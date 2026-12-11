import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { episodes, messages, posts, roadmapNodes, roadmaps, trash, user } from '../src/db/schema';
import { createEpisode, createTopic } from '../src/lib/content/edit';
import { readLesson, saveLesson } from '../src/lib/content/repo';
import { addToTrash, deleteFromTrash, listTrash, purgeTrash, restoreFromTrash, trashEpisode, trashMessage, trashPost } from '../src/lib/trash/repo';

async function setup() {
  const db = drizzle({ client: new PGlite(), casing: 'snake_case' });
  await migrate(db, { migrationsFolder: 'drizzle' });
  await db.insert(user).values({ id: 'u', name: 'Rashad', email: 'r@x.co' });
  return db;
}

test('trash: a post goes, comes back whole, and a taken address stops the restore', async () => {
  const db = await setup();
  const publishAt = new Date('2026-12-01T10:00:00Z');
  await db.insert(posts).values({ id: 'p1', slug: 'hello', date: '2026-12-01', status: 'published', publishAt, titleEn: 'Hello', bodyEn: '# Hi', tags: ['a'] });
  const t = (await trashPost(db, 'p1', 'u'))!;
  assert.equal((await db.select().from(posts)).length, 0);
  assert.deepEqual((await listTrash(db)).map((x) => [x.kind, x.title]), [['post', 'Hello']]);

  await db.insert(posts).values({ id: 'p2', slug: 'hello', date: '2026-12-02' });
  assert.deepEqual(await restoreFromTrash(db, t, 'u'), { ok: false, reason: 'taken' });
  await db.delete(posts).where(eq(posts.id, 'p2'));
  assert.deepEqual(await restoreFromTrash(db, t, 'u'), { ok: true, kind: 'post', href: '/admin/blog/p1' });
  const [back] = await db.select().from(posts);
  assert.equal(back.publishAt?.toISOString(), publishAt.toISOString(), 'dates come back as dates');
  assert.deepEqual(back.tags, ['a']);
  assert.equal((await listTrash(db)).length, 0);
  assert.deepEqual(await restoreFromTrash(db, t, 'u'), { ok: false, reason: 'missing' });
});

test('trash: an episode keeps its lesson and place; it needs its topic to come back', async () => {
  const db = await setup();
  await db.insert(roadmaps).values({ id: 'road-0001', slug: 'perl' });
  const a = await createTopic(db, 'road-0001', 'u');
  const e1 = (await createEpisode(db, 'road-0001', a, 'u'))!;
  const e2 = (await createEpisode(db, 'road-0001', a, 'u'))!;
  await saveLesson(db, e1, { en: '', ar: '# درس' }, 'u');
  const t = (await trashEpisode(db, 'road-0001', e1, 'u'))!;
  assert.equal(await trashEpisode(db, 'other-0001', e2, 'u'), null, 'only from its own roadmap');
  assert.deepEqual((await db.select({ id: episodes.id }).from(episodes)).map((e) => e.id), [e2]);
  const r = await restoreFromTrash(db, t, 'u');
  assert.ok(r.ok);
  assert.deepEqual(await readLesson(db, e1), { en: '', ar: '# درس' });

  const t2 = (await trashEpisode(db, 'road-0001', e2, 'u'))!;
  await db.delete(roadmapNodes).where(eq(roadmapNodes.id, a));
  assert.deepEqual(await restoreFromTrash(db, t2, 'u'), { ok: false, reason: 'no-topic' });
});

test('trash: messages; copies older than 30 days go; delete for good', async () => {
  const db = await setup();
  await db.insert(messages).values({ id: 'm1', name: 'Sara', email: 's@x.co', body: 'Hi there' });
  const t = (await trashMessage(db, 'm1', 'u'))!;
  const old = await addToTrash(db, 'project', 'old', 'Old', { item: {}, index: 0 }, 'u');
  await db.update(trash).set({ deletedAt: new Date(Date.now() - 31 * 24 * 3600 * 1000) }).where(eq(trash.id, old));
  assert.equal(await purgeTrash(db), 1);
  assert.deepEqual((await listTrash(db)).map((x) => x.id), [t]);
  assert.deepEqual(await restoreFromTrash(db, t, 'u'), { ok: true, kind: 'message', href: '/admin/inbox/m1' });
  const t3 = (await trashMessage(db, 'm1', 'u'))!;
  assert.ok(await deleteFromTrash(db, t3, 'u'));
  assert.equal((await db.select().from(messages)).length, 0);
});

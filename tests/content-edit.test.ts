import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { asc, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { auditLog, episodes, roadmapNodes, roadmaps, user } from '../src/db/schema';
import { bulkEpisodes, createEpisode, createTopic, deleteEpisode, deleteTopic, orderEpisodes, orderTopics, readEpisodeForEdit, saveEpisode, saveRoadmapMeta, saveTopic } from '../src/lib/content/edit';
import { readLesson, readTrees, saveLesson } from '../src/lib/content/repo';
import { bulkInput, episodeEdit } from '../src/lib/content/schema';

async function setup() {
  const db = drizzle({ client: new PGlite(), casing: 'snake_case' });
  await migrate(db, { migrationsFolder: 'drizzle' });
  await db.insert(user).values({ id: 'u', name: 'Rashad', email: 'r@x.co' });
  await db.insert(roadmaps).values({ id: 'road-0001', slug: 'perl', titleEn: 'Perl' });
  return db;
}
const order = async (db: Awaited<ReturnType<typeof setup>>) => {
  const [t] = await readTrees(db, { ids: ['road-0001'] });
  return t.nodes.map((n) => `${n.slug}: ${n.episodes.map((e) => e.slug).join(' ')}`);
};

test('topics and episodes: create, reorder, move, delete, one piece at a time', async () => {
  const db = await setup();
  const a = await createTopic(db, 'road-0001', 'u');
  const b = await createTopic(db, 'road-0001', 'u');
  assert.ok(await saveTopic(db, { id: a, roadmapId: 'road-0001', slug: 'basics', titleEn: 'Basics', titleAr: '', summaryEn: '', summaryAr: '' }, 'u'));
  assert.ok(!(await saveTopic(db, { id: a, roadmapId: 'other-0001', slug: 'x', titleEn: '', titleAr: '', summaryEn: '', summaryAr: '' }, 'u')), 'only in its own roadmap');
  const e1 = (await createEpisode(db, 'road-0001', a, 'u'))!;
  const e2 = (await createEpisode(db, 'road-0001', a, 'u'))!;
  const e3 = (await createEpisode(db, 'road-0001', b, 'u'))!;
  assert.equal(await createEpisode(db, 'other-0001', a, 'u'), null);
  assert.deepEqual(await order(db), ['basics: basics-1 basics-2', 'topic-2: topic-2-1']);

  await orderEpisodes(db, 'road-0001', a, [e2, e1, e3], 'u'); // e3 isn't in this topic: ignored
  await orderTopics(db, 'road-0001', [b, a], 'u');
  assert.deepEqual(await order(db), ['topic-2: topic-2-1', 'basics: basics-2 basics-1']);
  const pos = (await db.select({ p: episodes.position }).from(episodes).orderBy(asc(episodes.position))).map((r) => r.p);
  assert.deepEqual(pos, [0, 100, 101], 'topic × 100 + place');

  // Save one episode, moving it to the other topic: it goes to the end there.
  const edit = episodeEdit.parse({ id: e2, roadmapId: 'road-0001', nodeId: b, slug: 'scalars', part: 1, format: 'long', stage: 'published', titleEn: 'Scalars', titleAr: 'المتغيرات', summaryEn: '', summaryAr: '', youtubeId: 'https://youtu.be/dQw4w9WgXcQ', publishedAt: '2026-12-01', durationSec: '' });
  assert.equal(await saveEpisode(db, edit, 'u'), 'saved');
  assert.deepEqual(await order(db), ['topic-2: topic-2-1 scalars', 'basics: basics-1']);
  assert.equal(await saveEpisode(db, { ...edit, nodeId: 'nope-0001' }, 'u'), 'bad-topic');
  assert.equal(await saveEpisode(db, { ...edit, roadmapId: 'other-0001' }, 'u'), 'missing');
  assert.equal(episodeEdit.safeParse({ ...edit, youtubeId: null }).success, false, 'published needs a link');

  // The lesson isn't touched by saving the episode.
  await saveLesson(db, e2, { en: '# Lesson', ar: '' }, 'u');
  await saveEpisode(db, { ...edit, titleEn: 'Scalars!' }, 'u');
  assert.deepEqual(await readLesson(db, e2), { en: '# Lesson', ar: '' });

  const page = await readEpisodeForEdit(db, 'road-0001', e2);
  assert.equal(page?.prev?.id, e3);
  assert.equal(page?.next, null);
  assert.deepEqual(page?.place, { at: 2, of: 2 });

  assert.ok(await deleteEpisode(db, 'road-0001', e3, 'u'));
  assert.equal(await deleteTopic(db, 'road-0001', a, 'u'), 1, 'one episode went with it');
  assert.deepEqual(await order(db), ['topic-2: scalars']);
  assert.ok((await db.select().from(auditLog)).length >= 12, 'every write is logged');
});

test('bulk: publish skips episodes without a link; move keeps them in order at the end', async () => {
  const db = await setup();
  const a = await createTopic(db, 'road-0001', 'u');
  const b = await createTopic(db, 'road-0001', 'u');
  const ids = [];
  for (let i = 0; i < 3; i++) ids.push((await createEpisode(db, 'road-0001', a, 'u'))!);
  await db.update(episodes).set({ youtubeId: 'dQw4w9WgXcQ' }).where(eq(episodes.id, ids[0]));
  assert.deepEqual(await bulkEpisodes(db, bulkInput.parse({ roadmapId: 'road-0001', ids, stage: 'published' }), 'u'), { changed: 1, skipped: 2 });
  const [p] = await db.select().from(episodes).where(eq(episodes.id, ids[0]));
  assert.equal(p.stage, 'published');
  assert.ok(p.publishedAt, 'today is filled in');
  assert.deepEqual(await bulkEpisodes(db, bulkInput.parse({ roadmapId: 'road-0001', ids, stage: 'in_progress' }), 'u'), { changed: 3, skipped: 0 });

  await createEpisode(db, 'road-0001', b, 'u');
  assert.deepEqual(await bulkEpisodes(db, bulkInput.parse({ roadmapId: 'road-0001', ids: [ids[2], ids[0]], nodeId: b }), 'u'), { changed: 2, skipped: 0 });
  assert.deepEqual(await order(db), ['topic-1: topic-1-2', 'topic-2: topic-2-1 topic-1-1 topic-1-3']);
  assert.equal(await bulkEpisodes(db, bulkInput.parse({ roadmapId: 'road-0001', ids, nodeId: 'nope-0001' }), 'u'), null);
  assert.equal(bulkInput.safeParse({ roadmapId: 'road-0001', ids, stage: 'planned', nodeId: b }).success, false, 'one change at a time');
  assert.equal((await db.select().from(roadmapNodes)).length, 2);
});

test('roadmap settings save without touching topics', async () => {
  const db = await setup();
  await createTopic(db, 'road-0001', 'u');
  assert.ok(await saveRoadmapMeta(db, { id: 'road-0001', slug: 'perl-course', kind: 'course', color: 'red', titleEn: 'Perl', titleAr: 'بيرل', summaryEn: '', summaryAr: '', playlistUrl: null, visible: true, position: 1 }, 'u'));
  const [t] = await readTrees(db, { ids: ['road-0001'] });
  assert.equal(t.slug, 'perl-course');
  assert.equal(t.nodes.length, 1);
});

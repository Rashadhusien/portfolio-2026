import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { auditLog } from '../src/db/schema';
import { getPostById, importPosts, listPosts, savePost } from '../src/lib/posts/repo';
import type { PostInput } from '../src/lib/posts/schema';

const sample = (over: Partial<PostInput> = {}): PostInput => ({
  slug: 'hello',
  date: '2026-12-11',
  tags: ['Next.js'],
  status: 'published',
  publishAt: null,
  title: { en: 'Hello', ar: 'أهلا' },
  description: { en: 'Hi', ar: 'هاي' },
  body: { en: 'Text', ar: 'كلام' },
  ...over,
});

test('posts in the database: save, unique address, import once, audit rows', async () => {
  const client = new PGlite();
  const db = drizzle({ client, casing: 'snake_case' });
  await migrate(db, { migrationsFolder: './drizzle' });

  const a = await savePost(db, null, sample(), null);
  assert.ok(a.ok);
  const clash = await savePost(db, null, sample({ title: { en: 'Other', ar: 'تاني' } }), null);
  assert.deepEqual(clash, { ok: false, reason: 'slug' });
  if (a.ok) {
    const edited = await savePost(db, a.id, sample({ slug: 'hello-again', publishAt: '2027-01-01T10:00:00.000Z' }), null);
    assert.ok(edited.ok);
    const got = await getPostById(db, a.id);
    assert.equal(got?.slug, 'hello-again');
    assert.equal(got?.publishAt, '2027-01-01T10:00:00.000Z');
  }
  assert.equal(await importPosts(db, [sample({ slug: 'one' }), sample({ slug: 'hello-again' })], null), 1);
  assert.equal(await importPosts(db, [sample({ slug: 'one' })], null), 0);
  assert.deepEqual((await listPosts(db)).map((p) => p.slug).sort(), ['hello-again', 'one']);
  assert.deepEqual((await db.select().from(auditLog)).map((l) => l.action), ['save', 'save', 'import']);
  await client.close();
});

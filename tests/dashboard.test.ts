import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { crumbsFor, isCurrent } from '../src/components/admin/nav';
import { episodes, messages, posts, roadmapNodes, roadmaps } from '../src/db/schema';
import { adminSearch } from '../src/lib/search/repo';
import { needsAttention, overviewNumbers } from '../src/lib/stats/repo';

async function seeded() {
  const pg = new PGlite();
  const db = drizzle({ client: pg, casing: 'snake_case' });
  await migrate(db, { migrationsFolder: 'drizzle' });
  await db.insert(roadmaps).values({ id: 'r1', slug: 'bioperl', titleEn: 'Perl and BioPerl', titleAr: 'بيرل' });
  await db.insert(roadmapNodes).values({ id: 'n1', roadmapId: 'r1', slug: 'basics', titleEn: 'Basics' });
  const ep = (id: string, stage: string, extra: Partial<typeof episodes.$inferInsert> = {}) => ({ id, roadmapId: 'r1', nodeId: 'n1', slug: id, stage, titleEn: `Episode ${id}`, ...extra });
  await db.insert(episodes).values([
    ep('e1', 'published', { youtubeId: 'abc', publishedAt: '2026-12-01', lessonEn: '# hi' }),
    ep('e2', 'published', { youtubeId: 'def', publishedAt: '2026-10-20' }), // out, no lesson
    ep('e3', 'published'), // marked out, no link
    ep('e4', 'in_progress', { titleEn: 'Hashes 100%_done' }),
    ep('e5', 'planned'),
  ]);
  await db.insert(posts).values([
    { id: 'p1', slug: 'tedx', date: '2026-11-01', status: 'published', titleEn: 'Building TEDx tickets' },
    { id: 'p2', slug: 'draft', date: '2026-12-01', titleEn: 'A draft' },
  ]);
  const msg = (id: string, at: string, status = 'new') => ({ id, name: `Sender ${id}`, email: `${id}@x.co`, body: 'About a perl course', status, createdAt: new Date(at) });
  await db.insert(messages).values([msg('m1', '2026-12-09T10:00:00Z'), msg('m2', '2026-12-08T10:00:00Z', 'replied'), msg('m3', '2026-11-30T10:00:00Z', 'archived')]);
  return db;
}

test('overview: numbers against the period before, and what needs you', async () => {
  const db = await seeded();
  const now = new Date('2026-12-10T12:00:00Z');
  const n = await overviewNumbers(db, now);
  assert.deepEqual(n.messages, { thisWeek: 2, lastWeek: 1, unread: 1 });
  assert.deepEqual(n.episodes, { out: 2, total: 5, thisMonth: 1, lastMonth: 1 }, 'this month and last by the publish date');
  assert.deepEqual(n.posts, { live: 1, planned: 0, drafts: 1 });
  assert.deepEqual(await needsAttention(db), { unread: 1, drafts: 1, outNoLink: 1, outNoLesson: 1, inProgress: 1 });
});

test('search: finds each kind, treats % and _ literally, and links to the right page', async () => {
  const db = await seeded();
  const r = await adminSearch(db, 'perl');
  assert.deepEqual(r.roadmaps.map((h) => h.href), ['/admin/content/r1']);
  assert.equal(r.messages.length, 3, 'body text matches');
  assert.equal(r.messages[0].href, '/admin/inbox/m1', 'newest first');
  assert.deepEqual((await adminSearch(db, 'tedx')).posts.map((h) => h.href), ['/admin/blog/p1']);
  assert.deepEqual((await adminSearch(db, '100%_')).episodes.map((h) => h.id), ['e4']);
  assert.equal((await adminSearch(db, '%')).episodes.length, 1, '% alone is not a wildcard');
  assert.equal((await adminSearch(db, 'بيرل')).roadmaps.length, 1, 'Arabic titles too');
});

test('nav: current section and breadcrumbs from the path', () => {
  assert.ok(isCurrent('/admin', '/admin'));
  assert.ok(!isCurrent('/admin/blog', '/admin'), 'Overview only on /admin');
  assert.ok(isCurrent('/admin/blog/p1', '/admin/blog'));
  assert.ok(!isCurrent('/admin/blogroll', '/admin/blog'));
  assert.deepEqual(crumbsFor('/admin', null), [{ label: 'Overview' }]);
  assert.deepEqual(crumbsFor('/admin/inbox', null), [{ label: 'Inbox' }]);
  assert.deepEqual(crumbsFor('/admin/blog/new', null), [{ label: 'Blog', href: '/admin/blog' }, { label: 'New' }]);
  assert.deepEqual(crumbsFor('/admin/content/lesson/e1', null), [{ label: 'Roadmaps', href: '/admin/content' }, { label: 'Lesson' }]);
  assert.deepEqual(crumbsFor('/admin/content/r1', [{ label: 'Perl' }]), [{ label: 'Roadmaps', href: '/admin/content' }, { label: 'Perl' }]);
  assert.deepEqual(crumbsFor('/admin/nope', null), [{ label: 'Not found' }]);
});

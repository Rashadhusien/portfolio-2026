import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { mapStage, mergeSource, parseCourse, parseDsa, parseShorts, type SourceRoadmap } from '../src/lib/content/import';
import { fillLessons, readLesson, readTrees, saveLesson, saveRoadmap, writtenLessons } from '../src/lib/content/repo';
import { parseYoutubeId, roadmapInput } from '../src/lib/content/schema';

const COURSE = `| EP | Title | Stage | Notes |
|---|---|---|---|
| EP01 | رحلة البرنامج | script | x |
| EP02 | حل المشكلة | todo | |
| EP03 | مشاكل بيولوجية | edited | |
| EP04 | إيه هي Perl | todo | |`;
const SECTIONS = [
  { name: 'التفكير', en: 'Thinking', videos: 2 },
  { name: 'أساسيات', en: 'Basics', videos: 2 },
];
const META = { key: 'course:t', slug: 'bioperl', kind: 'course' as const, color: 'teal' as const, titleAr: 'ك', titleEn: 'C', summaryAr: '', summaryEn: '', playlistUrl: null, visible: true, position: 0 };

test('youtube links → ids', () => {
  assert.equal(parseYoutubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3'), 'dQw4w9WgXcQ');
  assert.equal(parseYoutubeId('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(parseYoutubeId('https://youtube.com/shorts/dQw4w9WgXcQ?si=x'), 'dQw4w9WgXcQ');
  assert.equal(parseYoutubeId('dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(parseYoutubeId('https://evil.com/watch?v=dQw4w9WgXcQ'), null);
});

test('board stages map to site stages; published needs a link from the dashboard', () => {
  assert.equal(mapStage('todo'), 'planned');
  assert.equal(mapStage('idea'), 'planned');
  assert.equal(mapStage('edited (اعتمد)'), 'in_progress');
  assert.equal(mapStage('published'), 'in_progress');
});

test('course board → sections by video count', () => {
  const r = parseCourse(COURSE, SECTIONS, META);
  assert.deepEqual(r.nodes.map((n) => n.episodes.map((e) => e.slug)), [['ep01', 'ep02'], ['ep03', 'ep04']]);
  assert.equal(r.nodes[1].titleEn, 'Basics');
});

test('dsa: topics after "## الحلقات" only, parts from STATUS', () => {
  const plan = `## مثال\n| جزء | x |\n|---|---|\n| 1 | not a topic |\n## الحلقات\n### A\n| # | الموضوع |\n|---|---|\n| 01 ✔ سكريبت | Data Structure |\n| 02 | Big-O |\n## قرارات مفتوحة\n| 9 | no |`;
  const status = `| الموضوع | الأجزاء | المرحلة |\n|---|---|---|\n| T01 · Data Structure | 3 | edited |`;
  const r = parseDsa(plan, status, { ...META, key: 'dsa', slug: 'dsa' });
  assert.deepEqual(r.nodes.map((n) => [n.slug, n.episodes.length]), [['t01', 3], ['t02', 0]]);
  assert.equal(r.nodes[0].episodes[2].slug, 't01-part-3');
});

test('shorts: one roadmap per known track', () => {
  const md = `## DSA (اتنقل)\ntext\n## Design System في دقيقة (DSY)\n| ID | الحلقة | المرحلة |\n|---|---|---|\n| DSY01 | يعني إيه | idea |\n| DSY02 | vs | script |\n## قرارات مفتوحة`;
  const r = parseShorts(md);
  assert.equal(r.length, 1);
  assert.equal(r[0].slug, 'design-system');
  assert.deepEqual(r[0].nodes.map((n) => n.episodes[0].stage), ['planned', 'in_progress']);
});

test('save, edit in dashboard, sync again: edits survive, new rows are added, removed rows go', async () => {
  const client = new PGlite();
  const db = drizzle({ client, casing: 'snake_case' });
  await migrate(db, { migrationsFolder: './drizzle' });

  const src: SourceRoadmap = parseCourse(COURSE, SECTIONS, META);
  await saveRoadmap(db, roadmapInput.parse(mergeSource(src, undefined, randomUUID)), null);
  let [tree] = await readTrees(db);
  assert.equal(tree.nodes.length, 2);

  // Dashboard: publish EP01 with a link and an English title; delete EP02.
  const edited = roadmapInput.parse({
    ...tree,
    nodes: tree.nodes.map((n) => ({
      ...n,
      episodes: n.episodes
        .filter((e) => e.slug !== 'ep02')
        .map((e) => (e.slug === 'ep01' ? { ...e, stage: 'published', youtubeId: 'https://youtu.be/dQw4w9WgXcQ', titleEn: 'The journey' } : e)),
    })),
  });
  await saveRoadmap(db, edited, null);
  [tree] = await readTrees(db);
  const ep01 = tree.nodes[0].episodes.find((e) => e.slug === 'ep01')!;
  assert.equal(ep01.youtubeId, 'dQw4w9WgXcQ');
  assert.equal(tree.nodes[0].episodes.length, 1);

  // Sync again with EP01 still "script" on the board: published + link + title stay; EP02 comes back.
  await saveRoadmap(db, roadmapInput.parse(mergeSource(src, tree, randomUUID)), null);
  [tree] = await readTrees(db);
  const again = tree.nodes[0].episodes.find((e) => e.slug === 'ep01')!;
  assert.equal(again.stage, 'published');
  assert.equal(again.titleEn, 'The journey');
  assert.equal(tree.nodes[0].episodes.length, 2);

  // A published episode without a link is refused.
  const bad = structuredClone(edited);
  bad.nodes[0].episodes[0].youtubeId = null;
  assert.ok(!roadmapInput.safeParse(bad).success);
  await client.close();
});

test('lessons: kept out of the trees, saved with an audit row, filled from files only while empty', async () => {
  const pg = new PGlite();
  const db = drizzle({ client: pg, casing: 'snake_case' });
  await migrate(db, { migrationsFolder: 'drizzle' });
  const src = parseCourse(COURSE, SECTIONS, META);
  await saveRoadmap(db, roadmapInput.parse(mergeSource(src, undefined, randomUUID)), null);
  const [tree] = await readTrees(db);
  const ep = tree.nodes[0].episodes[0];
  assert.equal('lessonAr' in ep, false, 'readTrees must not carry lesson text');
  assert.deepEqual(await readLesson(db, ep.id), { en: '', ar: '' });

  assert.equal(await fillLessons(db, { 'course:EP01': { ar: '## من الملف' }, 'course:EP99': { ar: 'x' } }), 1);
  assert.equal((await readLesson(db, ep.id))?.ar, '## من الملف');
  assert.deepEqual(await writtenLessons(db, tree.id), [ep.id]);

  assert.equal(await saveLesson(db, ep.id, { en: 'Edited', ar: 'متعدّل' }, null), true);
  assert.equal(await fillLessons(db, { 'course:EP01': { ar: 'من الملف تاني', en: 'file' } }), 0, 'never overwrites');
  assert.deepEqual(await readLesson(db, ep.id), { en: 'Edited', ar: 'متعدّل' });
  assert.equal(await saveLesson(db, randomUUID(), { en: '', ar: '' }, null), false);

  // Saving the roadmap again keeps the lesson.
  const [again] = await readTrees(db);
  await saveRoadmap(db, roadmapInput.parse(mergeSource(src, again, randomUUID)), null);
  assert.equal((await readLesson(db, ep.id))?.ar, 'متعدّل');
  const audit = await pg.query<{ n: number }>("select count(*)::int n from audit_log where entity = 'lesson'");
  assert.equal(audit.rows[0].n, 1);
  await pg.close();
});

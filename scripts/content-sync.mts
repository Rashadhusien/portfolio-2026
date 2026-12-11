/**
 * Pulls the production boards from D:\cody into the content tables.
 *   npm run content:sync            (writes)
 *   npm run content:sync -- --dry   (prints what would change)
 * CODY_DIR overrides the folder. Only adds rows and moves stages forward: what you edited in
 * /admin/content (titles, YouTube links, summaries, published) is kept.
 *
 * Written lessons: course/episodes/EPxx/lesson.md and dsa/Txx/Pn/lesson.md (Arabic), with an
 * optional lesson.en.md. A lesson is copied only into an episode whose lesson is still empty.
 */
import { randomUUID } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { course as courseEn } from '../src/lib/data.common';
import * as ar from '../src/lib/data.ar';
import { mergeSource, parseCourse, parseDsa, parseShorts, type SourceRoadmap } from '../src/lib/content/import';
import { fillLessons, readTrees, saveRoadmap, type Lesson } from '../src/lib/content/repo';
import { lf } from '../src/lib/posts/schema';
import { roadmapInput } from '../src/lib/content/schema';

const dir = process.env.CODY_DIR ?? 'D:/cody';
const read = (p: string) => (existsSync(join(dir, p)) ? readFileSync(join(dir, p), 'utf8') : '');
const dry = process.argv.includes('--dry');
const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is not set. Run `vercel env pull .env.local` first.');
  process.exit(1);
}

const sources: SourceRoadmap[] = [];
const courseStatus = read('course/STATUS.md');
if (courseStatus) {
  sources.push(
    parseCourse(courseStatus, courseEn.sections, {
      key: 'course:bioperl', slug: 'bioperl', kind: 'course', color: 'teal',
      titleAr: courseEn.title, titleEn: courseEn.titleEn,
      summaryEn: courseEn.summary, summaryAr: (ar as { course?: { summary: string } }).course?.summary ?? '',
      playlistUrl: courseEn.playlistUrl || null, visible: true, position: 0,
    }),
  );
}
const dsaPlan = read('dsa/PLAN.md');
if (dsaPlan) {
  sources.push(
    parseDsa(dsaPlan, read('dsa/STATUS.md'), {
      key: 'dsa', slug: 'dsa', kind: 'series', color: 'red',
      titleAr: 'Data Structures والخوارزميات', titleEn: 'Data structures & algorithms',
      summaryAr: 'كل موضوع سلسلة شورتس قصيرة بتدخل في العمق، ومعاها النقطة اللي الناس بتختلف عليها.',
      summaryEn: 'Each topic is a short series that goes deep, with the point people argue about.',
      playlistUrl: null, visible: true, position: 1,
    }),
  );
}
sources.push(...parseShorts(read('shorts/STATUS.md')));

const db = drizzle({ client: neon(url), casing: 'snake_case' });
const trees = await readTrees(db);
for (const src of sources) {
  const existing = trees.find((t) => t.sourceKey === src.key) ?? trees.find((t) => t.slug === src.slug);
  const merged = roadmapInput.parse(mergeSource(src, existing, randomUUID));
  const eps = merged.nodes.reduce((n, x) => n + x.episodes.length, 0);
  console.log(`${existing ? 'update' : 'new   '} ${merged.slug.padEnd(16)} ${merged.nodes.length} topics, ${eps} episodes`);
  if (!dry) await saveRoadmap(db, merged, null);
}
const list = (p: string) => (existsSync(join(dir, p)) ? readdirSync(join(dir, p)) : []);
const lessons: Record<string, Partial<Lesson>> = {};
const addLesson = (key: string, folder: string) => {
  const ar = lf(read(`${folder}/lesson.md`)).trim();
  const en = lf(read(`${folder}/lesson.en.md`)).trim();
  if (ar || en) lessons[key] = { ar, en };
};
for (const d of list('course/episodes')) if (/^EP\d+$/.test(d)) addLesson(`course:${d}`, `course/episodes/${d}`);
for (const t of list('dsa')) if (/^T\d+$/.test(t)) for (const p of list(`dsa/${t}`)) if (/^P\d+$/.test(p)) addLesson(`dsa:${t}:${Number(p.slice(1))}`, `dsa/${t}/${p}`);
console.log(`lessons  ${Object.keys(lessons).length} found: ${Object.keys(lessons).join(', ') || '-'}`);
if (!dry) console.log(`lessons  ${await fillLessons(db, lessons)} filled (only empty ones)`);

console.log(dry ? 'Dry run: nothing written.' : 'Done. Open /admin/content to add YouTube links and English titles.');

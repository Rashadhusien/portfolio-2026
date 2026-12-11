/**
 * Makes one database's content match another's: roadmaps (with topics, episodes and written
 * lessons) and blog posts. For moving what was set up on preview to production.
 *   SOURCE_DATABASE_URL=<preview url> npm run content:copy -- --dry
 *   SOURCE_DATABASE_URL=<preview url> npm run content:copy
 * DATABASE_URL (from .env.local) is the target. A target roadmap with the same source key or
 * address is replaced by the source one; roadmaps only in the target are left alone. Posts are
 * matched by address. Every write adds an audit_log row (user: none, this script).
 */
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { deleteRoadmap, readLesson, readTrees, saveLesson, saveRoadmap, type RoadmapTree } from '../src/lib/content/repo';
import { roadmapInput, type RoadmapInput } from '../src/lib/content/schema';
import { listPosts, savePost } from '../src/lib/posts/repo';
import { postInput } from '../src/lib/posts/schema';

const from = process.env.SOURCE_DATABASE_URL;
const to = process.env.DATABASE_URL;
const dry = process.argv.includes('--dry');
if (!from || !to) {
  console.error('Set SOURCE_DATABASE_URL (copy from) and DATABASE_URL (copy to).');
  process.exit(1);
}
if (from === to) {
  console.error('Source and target are the same database.');
  process.exit(1);
}
const src = drizzle({ client: neon(from), casing: 'snake_case' });
const dst = drizzle({ client: neon(to), casing: 'snake_case' });

const asInput = (t: RoadmapTree): RoadmapInput =>
  roadmapInput.parse({
    id: t.id, slug: t.slug, kind: t.kind, color: t.color, titleEn: t.titleEn, titleAr: t.titleAr, summaryEn: t.summaryEn, summaryAr: t.summaryAr,
    playlistUrl: t.playlistUrl, visible: t.visible, position: t.position, sourceKey: t.sourceKey,
    nodes: t.nodes.map((n) => ({
      id: n.id, slug: n.slug, titleEn: n.titleEn, titleAr: n.titleAr, summaryEn: n.summaryEn, summaryAr: n.summaryAr, sourceKey: n.sourceKey,
      episodes: n.episodes.map((e) => ({
        id: e.id, slug: e.slug, part: e.part, format: e.format, stage: e.stage, titleEn: e.titleEn, titleAr: e.titleAr, summaryEn: e.summaryEn, summaryAr: e.summaryAr,
        youtubeId: e.youtubeId, publishedAt: e.publishedAt, durationSec: e.durationSec, sourceKey: e.sourceKey,
      })),
    })),
  });

const [srcTrees, dstTrees] = await Promise.all([readTrees(src), readTrees(dst)]);
for (const t of srcTrees) {
  const old = dstTrees.find((d) => (t.sourceKey && d.sourceKey === t.sourceKey) || d.slug === t.slug);
  const eps = t.nodes.flatMap((n) => n.episodes);
  const live = eps.filter((e) => e.stage === 'published' && e.youtubeId).length;
  const lessons = (await Promise.all(eps.map((e) => readLesson(src, e.id)))).map((l, i) => ({ id: eps[i].id, l })).filter((x) => x.l && (x.l.en || x.l.ar));
  console.log(`${old ? 'replace' : 'add    '} ${t.slug.padEnd(16)} ${eps.length} episodes, ${live} out, ${lessons.length} lessons`);
  if (dry) continue;
  if (old && old.id !== t.id) await deleteRoadmap(dst, old.id, null);
  await saveRoadmap(dst, asInput(t), null);
  for (const { id, l } of lessons) await saveLesson(dst, id, l!, null);
}
for (const d of dstTrees) if (!srcTrees.some((t) => (t.sourceKey && d.sourceKey === t.sourceKey) || d.slug === t.slug)) console.log(`keep    ${d.slug} (only in the target)`);

const [srcPosts, dstPosts] = await Promise.all([listPosts(src), listPosts(dst)]);
for (const p of srcPosts) {
  const old = dstPosts.find((d) => d.slug === p.slug);
  console.log(`${old ? 'update ' : 'add    '} post ${p.slug} (${p.status})`);
  if (dry) continue;
  const r = await savePost(dst, old?.id ?? null, postInput.parse({ ...p, id: undefined, updatedAt: undefined }), null);
  if (!r.ok) console.error(`  could not save: ${r.reason}`);
}
console.log(dry ? 'Dry run: nothing written.' : 'Done. Public pages refresh within the hour, or on the next dashboard save.');

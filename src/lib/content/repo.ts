import { and, asc, eq, getTableColumns, inArray, notInArray, sql } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { auditLog, episodes, roadmapNodes, roadmaps } from '@/db/schema';
import type { RoadmapInput } from './schema';

type AnyDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;
type Query = { execute: () => Promise<unknown> };

export type Roadmap = typeof roadmaps.$inferSelect;
export type Node = typeof roadmapNodes.$inferSelect;
/** An episode without its written lesson (long text, read on its own with readLesson). */
export type Episode = Omit<typeof episodes.$inferSelect, 'lessonEn' | 'lessonAr'>;
const episodeColumns = Object.fromEntries(Object.entries(getTableColumns(episodes)).filter(([k]) => k !== 'lessonEn' && k !== 'lessonAr')) as Omit<
  ReturnType<typeof getTableColumns<typeof episodes>>,
  'lessonEn' | 'lessonAr'
>;
export type RoadmapTree = Roadmap & { nodes: (Node & { episodes: Episode[] })[] };

/** Runs the statements as one batch (Neon: one transaction), or one by one (PGlite in tests). */
async function runAll(db: AnyDb, qs: Query[]) {
  const batch = (db as unknown as { batch?: (q: Query[]) => Promise<unknown> }).batch;
  if (typeof batch === 'function') {
    await batch.call(db, qs);
    return;
  }
  for (const q of qs) await q.execute();
}

export async function listRoadmaps(db: AnyDb): Promise<Roadmap[]> {
  return db.select().from(roadmaps).orderBy(asc(roadmaps.position), asc(roadmaps.slug));
}

/** Every roadmap with its nodes and episodes, in order. One query per table. */
export async function readTrees(db: AnyDb, opts: { visibleOnly?: boolean; ids?: string[] } = {}): Promise<RoadmapTree[]> {
  const where = and(opts.visibleOnly ? eq(roadmaps.visible, true) : undefined, opts.ids ? inArray(roadmaps.id, opts.ids) : undefined);
  const rs = await db.select().from(roadmaps).where(where).orderBy(asc(roadmaps.position), asc(roadmaps.slug));
  if (!rs.length) return [];
  const ids = rs.map((r) => r.id);
  const ns = await db.select().from(roadmapNodes).where(inArray(roadmapNodes.roadmapId, ids)).orderBy(asc(roadmapNodes.position));
  const es = await db.select(episodeColumns).from(episodes).where(inArray(episodes.roadmapId, ids)).orderBy(asc(episodes.position));
  return rs.map((r) => ({
    ...r,
    nodes: ns.filter((n) => n.roadmapId === r.id).map((n) => ({ ...n, episodes: es.filter((e) => e.nodeId === n.id) })),
  }));
}

/** Saves a whole roadmap as the editor sends it: rows not in it are removed, the rest upserted. */
export async function saveRoadmap(db: AnyDb, t: RoadmapInput, userId: string | null) {
  const nodeIds = t.nodes.map((n) => n.id);
  const epRows = t.nodes.flatMap((n, ni) =>
    n.episodes.map((e, ei) => ({
      id: e.id,
      roadmapId: t.id,
      nodeId: n.id,
      slug: e.slug,
      part: e.part,
      format: e.format,
      stage: e.stage,
      titleEn: e.titleEn,
      titleAr: e.titleAr,
      summaryEn: e.summaryEn,
      summaryAr: e.summaryAr,
      youtubeId: e.youtubeId,
      publishedAt: e.publishedAt,
      durationSec: e.durationSec,
      position: ni * 100 + ei,
      sourceKey: e.sourceKey ?? null,
    })),
  );
  const epIds = epRows.map((e) => e.id);
  const r = {
    slug: t.slug,
    kind: t.kind,
    color: t.color,
    titleEn: t.titleEn,
    titleAr: t.titleAr,
    summaryEn: t.summaryEn,
    summaryAr: t.summaryAr,
    playlistUrl: t.playlistUrl,
    visible: t.visible,
    position: t.position,
    updatedAt: new Date(),
  };
  const ex = (col: string) => sql.raw(`excluded.${col}`);
  const qs: Query[] = [
    db.insert(roadmaps).values({ id: t.id, sourceKey: t.sourceKey ?? null, ...r }).onConflictDoUpdate({ target: roadmaps.id, set: r }),
    // Episodes first, then topics: removed rows go before new ones can clash on a slug.
    db.delete(episodes).where(and(eq(episodes.roadmapId, t.id), epIds.length ? notInArray(episodes.id, epIds) : undefined)),
    db.delete(roadmapNodes).where(and(eq(roadmapNodes.roadmapId, t.id), nodeIds.length ? notInArray(roadmapNodes.id, nodeIds) : undefined)),
  ];
  if (t.nodes.length) {
    qs.push(
      db
        .insert(roadmapNodes)
        .values(
          t.nodes.map((n, i) => ({
            id: n.id,
            roadmapId: t.id,
            slug: n.slug,
            titleEn: n.titleEn,
            titleAr: n.titleAr,
            summaryEn: n.summaryEn,
            summaryAr: n.summaryAr,
            position: i,
            sourceKey: n.sourceKey ?? null,
          })),
        )
        .onConflictDoUpdate({
          target: roadmapNodes.id,
          set: { slug: ex('slug'), titleEn: ex('title_en'), titleAr: ex('title_ar'), summaryEn: ex('summary_en'), summaryAr: ex('summary_ar'), position: ex('position') },
        }),
    );
  }
  if (epRows.length) {
    qs.push(
      db
        .insert(episodes)
        .values(epRows)
        .onConflictDoUpdate({
          target: episodes.id,
          set: {
            nodeId: ex('node_id'),
            slug: ex('slug'),
            part: ex('part'),
            format: ex('format'),
            stage: ex('stage'),
            titleEn: ex('title_en'),
            titleAr: ex('title_ar'),
            summaryEn: ex('summary_en'),
            summaryAr: ex('summary_ar'),
            youtubeId: ex('youtube_id'),
            publishedAt: ex('published_at'),
            durationSec: ex('duration_sec'),
            position: ex('position'),
          },
        }),
    );
  }
  qs.push(
    db.insert(auditLog).values({ userId, action: 'update', entity: 'roadmap', entityId: t.id, detail: { slug: t.slug, nodes: t.nodes.length, episodes: epRows.length } }),
  );
  await runAll(db, qs);
}

export async function deleteRoadmap(db: AnyDb, id: string, userId: string | null) {
  await runAll(db, [
    db.delete(roadmaps).where(eq(roadmaps.id, id)),
    db.insert(auditLog).values({ userId, action: 'delete', entity: 'roadmap', entityId: id }),
  ]);
}

export type Lesson = { en: string; ar: string };

/** The written lesson of one episode, or null when the episode doesn't exist. */
export async function readLesson(db: AnyDb, episodeId: string): Promise<Lesson | null> {
  const [row] = await db.select({ en: episodes.lessonEn, ar: episodes.lessonAr }).from(episodes).where(eq(episodes.id, episodeId)).limit(1);
  return row ?? null;
}

export async function saveLesson(db: AnyDb, episodeId: string, lesson: Lesson, userId: string | null): Promise<boolean> {
  const done = await db.update(episodes).set({ lessonEn: lesson.en, lessonAr: lesson.ar }).where(eq(episodes.id, episodeId)).returning({ slug: episodes.slug });
  if (done.length) await db.insert(auditLog).values({ userId, action: 'update', entity: 'lesson', entityId: done[0].slug });
  return done.length > 0;
}

/**
 * Lessons written next to the episodes in D:\cody (content:sync), by source key. Fills a language only
 * while it is empty, so text edited in the dashboard is never overwritten. Returns how many were filled.
 */
export async function fillLessons(db: AnyDb, byKey: Record<string, Partial<Lesson>>): Promise<number> {
  let filled = 0;
  for (const [key, l] of Object.entries(byKey)) {
    for (const [col, text] of [[episodes.lessonEn, l.en], [episodes.lessonAr, l.ar]] as const) {
      if (!text?.trim()) continue;
      const r = await db
        .update(episodes)
        .set(col === episodes.lessonEn ? { lessonEn: text } : { lessonAr: text })
        .where(and(eq(episodes.sourceKey, key), eq(col, '')))
        .returning({ id: episodes.id });
      filled += r.length;
    }
  }
  return filled;
}

/** Episodes of a roadmap that have a lesson in either language. */
export async function writtenLessons(db: AnyDb, roadmapId: string): Promise<string[]> {
  const rows = await db
    .select({ id: episodes.id })
    .from(episodes)
    .where(and(eq(episodes.roadmapId, roadmapId), sql`(${episodes.lessonEn} <> '' or ${episodes.lessonAr} <> '')`));
  return rows.map((r) => r.id);
}

/** Per roadmap: episodes without a YouTube link, and episodes out without a written lesson (for the dashboard's lists). */
export async function contentGaps(db: AnyDb): Promise<Record<string, { noLink: number; noLesson: number }>> {
  const rows = await db
    .select({
      id: episodes.roadmapId,
      noLink: sql<number>`count(*) filter (where ${episodes.youtubeId} is null)::int`,
      noLesson: sql<number>`count(*) filter (where ${episodes.stage} = 'published' and ${episodes.youtubeId} is not null and ${episodes.lessonEn} = '' and ${episodes.lessonAr} = '')::int`,
    })
    .from(episodes)
    .groupBy(episodes.roadmapId);
  return Object.fromEntries(rows.map((r) => [r.id, { noLink: Number(r.noLink), noLesson: Number(r.noLesson) }]));
}

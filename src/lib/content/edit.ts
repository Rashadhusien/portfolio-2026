import { randomUUID } from 'node:crypto';
import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { auditLog, episodes, roadmapNodes, roadmaps } from '@/db/schema';
import type { BulkInput, EpisodeEdit, RoadmapMetaInput, TopicInput } from './schema';

/*
 * The dashboard's edits, one piece at a time: the roadmap's own fields, one topic, one episode, an order,
 * or several episodes at once. (saveRoadmap in repo.ts still writes a whole tree, for content:sync and content:copy.)
 * Episode positions are topic position × 100 + place in the topic, so the site's order follows both.
 */

type AnyDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

const log = (db: AnyDb, userId: string | null, action: string, entity: string, entityId: string, detail?: Record<string, unknown>) =>
  db.insert(auditLog).values({ userId, action, entity, entityId, detail: detail ?? null });

/** Rewrites episode positions from the topics' order and each topic's own order (one statement). */
export async function renumber(db: AnyDb, roadmapId: string) {
  await db.execute(sql`
    update ${episodes} as e
    set position = n.position * 100 + o.rn
    from (
      select id, (row_number() over (partition by node_id order by position, id) - 1)::int as rn
      from ${episodes} where roadmap_id = ${roadmapId}
    ) as o, ${roadmapNodes} as n
    where e.id = o.id and n.id = e.node_id`);
}

/** `base`, or `base-2`, `base-3`… whichever no one in `taken` uses. */
function freeSlug(base: string, taken: Set<string>) {
  if (!taken.has(base)) return base;
  for (let i = 2; ; i++) if (!taken.has(`${base}-${i}`.slice(0, 80))) return `${base}-${i}`.slice(0, 80);
}

export async function saveRoadmapMeta(db: AnyDb, m: RoadmapMetaInput, userId: string | null): Promise<boolean> {
  const { id, ...fields } = m;
  const done = await db
    .update(roadmaps)
    .set({ ...fields, updatedAt: new Date() })
    .where(eq(roadmaps.id, id))
    .returning({ id: roadmaps.id });
  if (done.length) await log(db, userId, 'update', 'roadmap', id, { slug: m.slug });
  return done.length > 0;
}

/** A new, empty topic at the end. Returns its id. */
export async function createTopic(db: AnyDb, roadmapId: string, userId: string | null): Promise<string> {
  const ns = await db.select({ slug: roadmapNodes.slug, position: roadmapNodes.position }).from(roadmapNodes).where(eq(roadmapNodes.roadmapId, roadmapId));
  const id = randomUUID();
  const slug = freeSlug(`topic-${ns.length + 1}`, new Set(ns.map((n) => n.slug)));
  await db.insert(roadmapNodes).values({ id, roadmapId, slug, position: ns.reduce((m, n) => Math.max(m, n.position + 1), 0) });
  await log(db, userId, 'create', 'topic', id, { slug });
  return id;
}

export async function saveTopic(db: AnyDb, t: TopicInput, userId: string | null): Promise<boolean> {
  const done = await db
    .update(roadmapNodes)
    .set({ slug: t.slug, titleEn: t.titleEn, titleAr: t.titleAr, summaryEn: t.summaryEn, summaryAr: t.summaryAr })
    .where(and(eq(roadmapNodes.id, t.id), eq(roadmapNodes.roadmapId, t.roadmapId)))
    .returning({ id: roadmapNodes.id });
  if (done.length) await log(db, userId, 'update', 'topic', t.id, { slug: t.slug });
  return done.length > 0;
}

/** Deletes a topic with its episodes. Returns how many episodes went with it (null: no such topic). */
export async function deleteTopic(db: AnyDb, roadmapId: string, nodeId: string, userId: string | null): Promise<number | null> {
  const eps = await db.select({ id: episodes.id }).from(episodes).where(eq(episodes.nodeId, nodeId));
  const done = await db
    .delete(roadmapNodes)
    .where(and(eq(roadmapNodes.id, nodeId), eq(roadmapNodes.roadmapId, roadmapId)))
    .returning({ slug: roadmapNodes.slug });
  if (!done.length) return null;
  await log(db, userId, 'delete', 'topic', nodeId, { slug: done[0].slug, episodes: eps.length });
  return eps.length;
}

/** Sets positions from a list of ids (each id gets its index), only for rows of this roadmap. */
async function setPositions(db: AnyDb, table: typeof episodes | typeof roadmapNodes, roadmapId: string, ids: string[]) {
  const values = sql.join(
    ids.map((id, i) => sql`(${id}, ${i}::int)`),
    sql`, `,
  );
  await db.execute(sql`
    update ${table} as t set position = v.pos
    from (values ${values}) as v(id, pos)
    where t.id = v.id and t.roadmap_id = ${roadmapId}`);
}

export async function orderTopics(db: AnyDb, roadmapId: string, ids: string[], userId: string | null) {
  await setPositions(db, roadmapNodes, roadmapId, ids);
  await renumber(db, roadmapId);
  await log(db, userId, 'reorder', 'topic', roadmapId, { count: ids.length });
}

export async function orderEpisodes(db: AnyDb, roadmapId: string, nodeId: string, ids: string[], userId: string | null) {
  // Only episodes of this topic move; anything else in the list is ignored.
  const own = new Set(
    (await db.select({ id: episodes.id }).from(episodes).where(and(eq(episodes.roadmapId, roadmapId), eq(episodes.nodeId, nodeId)))).map((e) => e.id),
  );
  const list = ids.filter((id) => own.has(id));
  if (!list.length) return;
  await setPositions(db, episodes, roadmapId, list);
  await renumber(db, roadmapId);
  await log(db, userId, 'reorder', 'episode', nodeId, { count: list.length });
}

/** A new planned episode at the end of a topic. Returns its id, or null when the topic isn't in this roadmap. */
export async function createEpisode(db: AnyDb, roadmapId: string, nodeId: string, userId: string | null): Promise<string | null> {
  const [node] = await db
    .select({ slug: roadmapNodes.slug })
    .from(roadmapNodes)
    .where(and(eq(roadmapNodes.id, nodeId), eq(roadmapNodes.roadmapId, roadmapId)));
  if (!node) return null;
  const all = await db
    .select({ slug: episodes.slug, nodeId: episodes.nodeId, format: episodes.format })
    .from(episodes)
    .where(eq(episodes.roadmapId, roadmapId))
    .orderBy(asc(episodes.position));
  const mine = all.filter((e) => e.nodeId === nodeId);
  const id = randomUUID();
  const slug = freeSlug(`${node.slug}-${mine.length + 1}`.slice(0, 80), new Set(all.map((e) => e.slug)));
  await db.insert(episodes).values({ id, roadmapId, nodeId, slug, part: mine.length + 1, format: mine.at(-1)?.format ?? 'long', position: 1_000_000 });
  await renumber(db, roadmapId);
  await log(db, userId, 'create', 'episode', id, { slug });
  return id;
}

/** Saves one episode's fields (not its lesson). Moving it to another topic puts it at the end there. */
export async function saveEpisode(db: AnyDb, e: EpisodeEdit, userId: string | null): Promise<'saved' | 'missing' | 'bad-topic'> {
  const [now] = await db
    .select({ nodeId: episodes.nodeId })
    .from(episodes)
    .where(and(eq(episodes.id, e.id), eq(episodes.roadmapId, e.roadmapId)));
  if (!now) return 'missing';
  const moved = now.nodeId !== e.nodeId;
  if (moved) {
    const [n] = await db.select({ id: roadmapNodes.id }).from(roadmapNodes).where(and(eq(roadmapNodes.id, e.nodeId), eq(roadmapNodes.roadmapId, e.roadmapId)));
    if (!n) return 'bad-topic';
  }
  await db
    .update(episodes)
    .set({
      nodeId: e.nodeId,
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
      ...(moved ? { position: 1_000_000 } : {}),
    })
    .where(eq(episodes.id, e.id));
  if (moved) await renumber(db, e.roadmapId);
  await log(db, userId, 'update', 'episode', e.id, { slug: e.slug, ...(moved ? { movedTo: e.nodeId } : {}) });
  return 'saved';
}

export async function deleteEpisode(db: AnyDb, roadmapId: string, episodeId: string, userId: string | null): Promise<boolean> {
  const done = await db
    .delete(episodes)
    .where(and(eq(episodes.id, episodeId), eq(episodes.roadmapId, roadmapId)))
    .returning({ slug: episodes.slug });
  if (done.length) await log(db, userId, 'delete', 'episode', episodeId, { slug: done[0].slug });
  return done.length > 0;
}

/**
 * Several episodes at once. A stage: "published" only reaches episodes with a YouTube link (the rest are
 * skipped and counted), and fills in today's date where none is set. A topic: they go to its end, in order.
 */
export async function bulkEpisodes(db: AnyDb, b: BulkInput, userId: string | null): Promise<{ changed: number; skipped: number } | null> {
  const mine = and(eq(episodes.roadmapId, b.roadmapId), inArray(episodes.id, b.ids));
  let changed: { id: string }[];
  if (b.stage) {
    const publish = b.stage === 'published';
    changed = await db
      .update(episodes)
      .set({ stage: b.stage, ...(publish ? { publishedAt: sql`coalesce(${episodes.publishedAt}, current_date)` } : {}) })
      .where(publish ? and(mine, sql`${episodes.youtubeId} is not null`) : mine)
      .returning({ id: episodes.id });
  } else {
    const [n] = await db.select({ id: roadmapNodes.id }).from(roadmapNodes).where(and(eq(roadmapNodes.id, b.nodeId!), eq(roadmapNodes.roadmapId, b.roadmapId)));
    if (!n) return null;
    changed = await db
      .update(episodes)
      .set({ nodeId: b.nodeId!, position: sql`1000000 + ${episodes.position}` })
      .where(mine)
      .returning({ id: episodes.id });
    await renumber(db, b.roadmapId);
  }
  await log(db, userId, 'update', 'episode', b.roadmapId, { bulk: b.stage ? { stage: b.stage } : { movedTo: b.nodeId }, count: changed.length });
  return { changed: changed.length, skipped: b.ids.length - changed.length };
}

/** One episode with what its page needs: the roadmap, the topics (to move it), and its neighbours in the topic. */
export async function readEpisodeForEdit(db: AnyDb, roadmapId: string, episodeId: string) {
  const [row] = await db
    .select()
    .from(episodes)
    .where(and(eq(episodes.id, episodeId), eq(episodes.roadmapId, roadmapId)));
  if (!row) return null;
  const [r] = await db.select().from(roadmaps).where(eq(roadmaps.id, roadmapId));
  const topics = await db
    .select({ id: roadmapNodes.id, titleEn: roadmapNodes.titleEn, titleAr: roadmapNodes.titleAr, slug: roadmapNodes.slug })
    .from(roadmapNodes)
    .where(eq(roadmapNodes.roadmapId, roadmapId))
    .orderBy(asc(roadmapNodes.position));
  const siblings = await db
    .select({ id: episodes.id, titleEn: episodes.titleEn, titleAr: episodes.titleAr, slug: episodes.slug })
    .from(episodes)
    .where(eq(episodes.nodeId, row.nodeId))
    .orderBy(asc(episodes.position));
  const at = siblings.findIndex((s) => s.id === row.id);
  return { episode: row, roadmap: r, topics, prev: siblings[at - 1] ?? null, next: siblings[at + 1] ?? null, place: { at: at + 1, of: siblings.length } };
}


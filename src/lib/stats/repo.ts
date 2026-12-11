import { desc, eq, lt, sql } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { auditLog, episodes, messages, posts, roadmaps, user } from '@/db/schema';

type AnyDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

const TZ = 'Africa/Cairo';

/** Contact messages per week (weeks start Monday, Cairo time), oldest first, empty weeks included. */
export async function messagesPerWeek(db: AnyDb, weeks = 8, now = new Date()): Promise<{ week: string; count: number }[]> {
  const rows = await db.execute<{ week: string; count: number }>(sql`
    with w as (
      select generate_series(
        date_trunc('week', (${now.toISOString()}::timestamptz at time zone ${TZ})) - make_interval(weeks => ${weeks - 1}),
        date_trunc('week', (${now.toISOString()}::timestamptz at time zone ${TZ})),
        interval '1 week'
      ) as week
    )
    select to_char(w.week, 'YYYY-MM-DD') as week, count(m.id)::int as count
    from w
    left join ${messages} m on date_trunc('week', m.created_at at time zone ${TZ}) = w.week
    group by w.week
    order by w.week`);
  const list = Array.isArray(rows) ? rows : (rows as { rows: { week: string; count: number }[] }).rows;
  return list.map((r) => ({ week: r.week, count: Number(r.count) }));
}

/** Episodes out per roadmap (published with a YouTube link), and how many there are in all. */
export async function episodesByRoadmap(db: AnyDb): Promise<{ slug: string; title: string; out: number; total: number }[]> {
  const rows = await db
    .select({
      slug: roadmaps.slug,
      title: sql<string>`coalesce(nullif(${roadmaps.titleEn}, ''), ${roadmaps.titleAr})`,
      out: sql<number>`count(${episodes.id}) filter (where ${episodes.stage} = 'published' and ${episodes.youtubeId} is not null)::int`,
      total: sql<number>`count(${episodes.id})::int`,
    })
    .from(roadmaps)
    .leftJoin(episodes, eq(episodes.roadmapId, roadmaps.id))
    .groupBy(roadmaps.id)
    .orderBy(roadmaps.position, roadmaps.slug);
  return rows.map((r) => ({ ...r, out: Number(r.out), total: Number(r.total) }));
}

/** Posts by state: live (published and due), planned (published later), drafts. */
export async function postCounts(db: AnyDb, now = new Date()) {
  const [r] = await db
    .select({
      live: sql<number>`count(*) filter (where ${posts.status} = 'published' and (${posts.publishAt} is null or ${posts.publishAt} <= ${now.toISOString()}))::int`,
      planned: sql<number>`count(*) filter (where ${posts.status} = 'published' and ${posts.publishAt} > ${now.toISOString()})::int`,
      drafts: sql<number>`count(*) filter (where ${posts.status} <> 'published')::int`,
    })
    .from(posts);
  return { live: Number(r?.live ?? 0), planned: Number(r?.planned ?? 0), drafts: Number(r?.drafts ?? 0) };
}

export const ACTIVITY_PAGE = 50;

/** The audit log, newest first, with who did it. `before` is the last id of the previous page. */
export async function activity(db: AnyDb, before?: number) {
  return db
    .select({ id: auditLog.id, at: auditLog.at, action: auditLog.action, entity: auditLog.entity, entityId: auditLog.entityId, detail: auditLog.detail, who: user.name })
    .from(auditLog)
    .leftJoin(user, eq(user.id, auditLog.userId))
    .where(before ? lt(auditLog.id, before) : undefined)
    .orderBy(desc(auditLog.id))
    .limit(ACTIVITY_PAGE + 1);
}

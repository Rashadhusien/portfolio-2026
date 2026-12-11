import { desc, eq, ilike, or } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { episodes, messages, posts, roadmaps } from '@/db/schema';

type AnyDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

export type SearchHit = { id: string; title: string; sub: string; href: string };
export type SearchResults = { roadmaps: SearchHit[]; episodes: SearchHit[]; posts: SearchHit[]; messages: SearchHit[] };

const PER_KIND = 5;

/** `%q%` for ILIKE, with the user's own % and _ taken literally. */
function likeAll(q: string) {
  return `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

/** First non-empty of the two languages. */
const either = (en: string, ar: string) => en.trim() || ar.trim() || '(untitled)';

/** The dashboard's search (Ctrl+K): roadmaps, episodes, posts and messages whose text has `q`, a few of each. */
export async function adminSearch(db: AnyDb, query: string): Promise<SearchResults> {
  const q = likeAll(query.trim());
  const [rm, ep, ps, ms] = await Promise.all([
    db
      .select({ id: roadmaps.id, en: roadmaps.titleEn, ar: roadmaps.titleAr, slug: roadmaps.slug })
      .from(roadmaps)
      .where(or(ilike(roadmaps.titleEn, q), ilike(roadmaps.titleAr, q), ilike(roadmaps.slug, q)))
      .orderBy(roadmaps.position)
      .limit(PER_KIND),
    db
      .select({ id: episodes.id, roadmapId: episodes.roadmapId, en: episodes.titleEn, ar: episodes.titleAr, stage: episodes.stage, rEn: roadmaps.titleEn, rAr: roadmaps.titleAr })
      .from(episodes)
      .innerJoin(roadmaps, eq(roadmaps.id, episodes.roadmapId))
      .where(or(ilike(episodes.titleEn, q), ilike(episodes.titleAr, q), ilike(episodes.slug, q)))
      .orderBy(roadmaps.position, episodes.position)
      .limit(PER_KIND),
    db
      .select({ id: posts.id, en: posts.titleEn, ar: posts.titleAr, status: posts.status, date: posts.date })
      .from(posts)
      .where(or(ilike(posts.titleEn, q), ilike(posts.titleAr, q), ilike(posts.slug, q)))
      .orderBy(desc(posts.date))
      .limit(PER_KIND),
    db
      .select({ id: messages.id, name: messages.name, status: messages.status, body: messages.body })
      .from(messages)
      .where(or(ilike(messages.name, q), ilike(messages.email, q), ilike(messages.body, q)))
      .orderBy(desc(messages.createdAt))
      .limit(PER_KIND),
  ]);
  return {
    roadmaps: rm.map((r) => ({ id: r.id, title: either(r.en, r.ar), sub: r.slug, href: `/admin/content/${r.id}` })),
    episodes: ep.map((e) => ({ id: e.id, title: either(e.en, e.ar), sub: `${either(e.rEn, e.rAr)} · ${e.stage.replace('_', ' ')}`, href: `/admin/content/${e.roadmapId}/${e.id}` })),
    posts: ps.map((p) => ({ id: p.id, title: either(p.en, p.ar), sub: `${p.status} · ${p.date}`, href: `/admin/blog/${p.id}` })),
    messages: ms.map((m) => ({ id: m.id, title: m.name, sub: `${m.status} · ${m.body.slice(0, 60)}`, href: `/admin/inbox/${m.id}` })),
  };
}

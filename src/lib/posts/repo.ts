import { desc, eq } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { auditLog, posts } from '@/db/schema';
import type { BlogPost, PostInput } from './schema';

type AnyDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;
type Row = typeof posts.$inferSelect;

const fromRow = (r: Row): BlogPost => ({
  id: r.id,
  slug: r.slug,
  date: r.date,
  tags: r.tags,
  status: r.status === 'published' ? 'published' : 'draft',
  publishAt: r.publishAt ? r.publishAt.toISOString() : null,
  title: { en: r.titleEn, ar: r.titleAr },
  description: { en: r.descriptionEn, ar: r.descriptionAr },
  body: { en: r.bodyEn, ar: r.bodyAr },
  updatedAt: r.updatedAt.toISOString(),
});

const toRow = (p: PostInput) => ({
  slug: p.slug,
  date: p.date,
  tags: p.tags,
  status: p.status,
  publishAt: p.publishAt ? new Date(p.publishAt) : null,
  titleEn: p.title.en,
  titleAr: p.title.ar,
  descriptionEn: p.description.en,
  descriptionAr: p.description.ar,
  bodyEn: p.body.en,
  bodyAr: p.body.ar,
});

/** Every post, newest date first. */
export async function listPosts(db: AnyDb): Promise<BlogPost[]> {
  return (await db.select().from(posts).orderBy(desc(posts.date), desc(posts.createdAt))).map(fromRow);
}

export async function getPostById(db: AnyDb, id: string): Promise<BlogPost | null> {
  const [row] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  return row ? fromRow(row) : null;
}

export type SaveResult = { ok: true; id: string } | { ok: false; reason: 'slug' | 'gone' };

/** Creates (id null) or updates a post. The address must stay unique. */
export async function savePost(db: AnyDb, id: string | null, p: PostInput, userId: string | null): Promise<SaveResult> {
  const [clash] = await db.select({ id: posts.id }).from(posts).where(eq(posts.slug, p.slug)).limit(1);
  if (clash && clash.id !== id) return { ok: false, reason: 'slug' };
  if (id) {
    const done = await db.update(posts).set({ ...toRow(p), updatedAt: new Date() }).where(eq(posts.id, id)).returning({ id: posts.id });
    if (!done.length) return { ok: false, reason: 'gone' };
  } else {
    id = crypto.randomUUID();
    await db.insert(posts).values({ ...toRow(p), id });
  }
  await db.insert(auditLog).values({ userId, action: 'save', entity: 'post', entityId: p.slug, detail: { status: p.status } });
  return { ok: true, id };
}

export async function deletePost(db: AnyDb, id: string, userId: string | null): Promise<boolean> {
  const done = await db.delete(posts).where(eq(posts.id, id)).returning({ slug: posts.slug });
  if (done.length) await db.insert(auditLog).values({ userId, action: 'delete', entity: 'post', entityId: done[0].slug });
  return done.length > 0;
}

/** Copies posts in (the ones from the code); an address already there is left alone. Returns how many were added. */
export async function importPosts(db: AnyDb, list: PostInput[], userId: string | null): Promise<number> {
  let added = 0;
  for (const p of list) {
    const r = await db.insert(posts).values({ ...toRow(p), id: crypto.randomUUID() }).onConflictDoNothing({ target: posts.slug }).returning({ id: posts.id });
    added += r.length;
  }
  if (added) await db.insert(auditLog).values({ userId, action: 'import', entity: 'post', detail: { added } });
  return added;
}

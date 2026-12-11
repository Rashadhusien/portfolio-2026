import { randomUUID } from 'node:crypto';
import { and, desc, eq, getTableColumns, lt } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT, PgTable } from 'drizzle-orm/pg-core';
import { auditLog, episodes, messages, posts, roadmapNodes, trash } from '@/db/schema';
import { renumber } from '@/lib/content/edit';

/*
 * The 30-day trash. Deleting a post, an episode, a message or a project keeps a copy of it here and
 * then removes it, so every page that reads those tables stays as it was (nothing to filter out).
 * Restoring puts the copy back. Copies older than TRASH_DAYS are removed by purgeTrash.
 */

type AnyDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;
export type TrashKind = 'post' | 'episode' | 'message' | 'project';
export const TRASH_DAYS = 30;

/** JSON turns dates into strings; timestamp columns want Date objects back. */
function revive<T extends PgTable>(table: T, data: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [key, col] of Object.entries(getTableColumns(table))) {
    if (!(key in data)) continue;
    const v = data[key];
    out[key] = col.columnType === 'PgTimestamp' && typeof v === 'string' ? new Date(v) : v;
  }
  return out;
}

const isDup = (e: unknown) => /unique|duplicate/i.test(String(e)) || /unique|duplicate/i.test(String((e as { cause?: unknown })?.cause));

/** Keeps a copy in the trash. Returns the trash id. */
export async function addToTrash(db: AnyDb, kind: TrashKind, itemId: string, title: string, data: unknown, userId: string | null) {
  const id = randomUUID();
  await db.insert(trash).values({ id, kind, itemId, title: title.slice(0, 200), data, deletedBy: userId });
  await db.insert(auditLog).values({ userId, action: 'delete', entity: kind, entityId: itemId, detail: { trash: id } });
  return id;
}

export async function trashPost(db: AnyDb, id: string, userId: string | null): Promise<string | null> {
  const [row] = await db.select().from(posts).where(eq(posts.id, id));
  if (!row) return null;
  const t = await addToTrash(db, 'post', id, row.titleEn || row.titleAr || row.slug, row, userId);
  await db.delete(posts).where(eq(posts.id, id));
  return t;
}

export async function trashEpisode(db: AnyDb, roadmapId: string, id: string, userId: string | null): Promise<string | null> {
  const [row] = await db
    .select()
    .from(episodes)
    .where(and(eq(episodes.id, id), eq(episodes.roadmapId, roadmapId)));
  if (!row) return null;
  const t = await addToTrash(db, 'episode', id, row.titleAr || row.titleEn || row.slug, row, userId);
  await db.delete(episodes).where(eq(episodes.id, id));
  await renumber(db, roadmapId);
  return t;
}

export async function trashMessage(db: AnyDb, id: string, userId: string | null): Promise<string | null> {
  const [row] = await db.select().from(messages).where(eq(messages.id, id));
  if (!row) return null;
  const t = await addToTrash(db, 'message', id, `${row.name}: ${row.body.slice(0, 80)}`, row, userId);
  await db.delete(messages).where(eq(messages.id, id));
  return t;
}

export type RestoreResult =
  | { ok: true; kind: TrashKind; href: string }
  | { ok: false; reason: 'missing' | 'taken' | 'no-topic' | 'project' };

/**
 * Puts a post, episode or message back (projects are put back by their action, which owns that list).
 * 'taken': something else uses its address now. 'no-topic': the episode's topic was deleted.
 */
export async function restoreFromTrash(db: AnyDb, trashId: string, userId: string | null): Promise<RestoreResult> {
  const [t] = await db.select().from(trash).where(eq(trash.id, trashId));
  if (!t) return { ok: false, reason: 'missing' };
  const data = t.data as Record<string, unknown>;
  let href = '/admin';
  try {
    if (t.kind === 'post') {
      await db.insert(posts).values(revive(posts, data) as typeof posts.$inferInsert);
      href = `/admin/blog/${t.itemId}`;
    } else if (t.kind === 'message') {
      await db.insert(messages).values(revive(messages, data) as typeof messages.$inferInsert);
      href = `/admin/inbox/${t.itemId}`;
    } else if (t.kind === 'episode') {
      const row = revive(episodes, data) as typeof episodes.$inferInsert;
      const [node] = await db.select({ id: roadmapNodes.id }).from(roadmapNodes).where(eq(roadmapNodes.id, row.nodeId));
      if (!node) return { ok: false, reason: 'no-topic' };
      await db.insert(episodes).values(row);
      await renumber(db, row.roadmapId);
      href = `/admin/content/${row.roadmapId}/${t.itemId}`;
    } else return { ok: false, reason: 'project' };
  } catch (e) {
    if (isDup(e)) return { ok: false, reason: 'taken' };
    throw e;
  }
  await db.delete(trash).where(eq(trash.id, trashId));
  await db.insert(auditLog).values({ userId, action: 'restore', entity: t.kind, entityId: t.itemId });
  return { ok: true, kind: t.kind as TrashKind, href };
}

export async function readTrashItem(db: AnyDb, id: string) {
  const [t] = await db.select().from(trash).where(eq(trash.id, id));
  return t ?? null;
}

/** What's in the trash, newest first (without the copies themselves). */
export async function listTrash(db: AnyDb) {
  return db
    .select({ id: trash.id, kind: trash.kind, itemId: trash.itemId, title: trash.title, deletedAt: trash.deletedAt })
    .from(trash)
    .orderBy(desc(trash.deletedAt))
    .limit(200);
}

/** Removes one copy for good. */
export async function deleteFromTrash(db: AnyDb, id: string, userId: string | null): Promise<boolean> {
  const done = await db.delete(trash).where(eq(trash.id, id)).returning({ kind: trash.kind, itemId: trash.itemId });
  if (done.length) await db.insert(auditLog).values({ userId, action: 'purge', entity: done[0].kind, entityId: done[0].itemId });
  return done.length > 0;
}

/** Removes copies older than TRASH_DAYS. Returns how many went. */
export async function purgeTrash(db: AnyDb, now = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - TRASH_DAYS * 24 * 3600 * 1000);
  const done = await db.delete(trash).where(lt(trash.deletedAt, cutoff)).returning({ id: trash.id });
  return done.length;
}

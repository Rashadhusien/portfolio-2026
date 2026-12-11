import { count, desc, eq } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { auditLog, messages } from '@/db/schema';

type AnyDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

export const STATUSES = ['new', 'replied', 'archived'] as const;
export type MessageStatus = (typeof STATUSES)[number];
export type Message = typeof messages.$inferSelect;
export type NewMessage = Omit<typeof messages.$inferInsert, 'id' | 'status' | 'createdAt' | 'updatedAt'>;

/** Saves a message from the contact form; returns its id. */
export async function addMessage(db: AnyDb, m: NewMessage): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(messages).values({ ...m, id });
  return id;
}

export async function markEmailed(db: AnyDb, id: string) {
  await db.update(messages).set({ emailed: true }).where(eq(messages.id, id));
}

export async function listMessages(db: AnyDb, status: MessageStatus, limit = 100): Promise<Message[]> {
  return db.select().from(messages).where(eq(messages.status, status)).orderBy(desc(messages.createdAt)).limit(limit);
}

export async function countByStatus(db: AnyDb): Promise<Record<MessageStatus, number>> {
  const rows = await db.select({ status: messages.status, n: count() }).from(messages).groupBy(messages.status);
  const out = { new: 0, replied: 0, archived: 0 };
  for (const r of rows) if (r.status in out) out[r.status as MessageStatus] = Number(r.n);
  return out;
}

export async function getMessage(db: AnyDb, id: string): Promise<Message | null> {
  const [row] = await db.select().from(messages).where(eq(messages.id, id)).limit(1);
  return row ?? null;
}

export async function setStatus(db: AnyDb, id: string, status: MessageStatus, userId: string | null): Promise<boolean> {
  const done = await db
    .update(messages)
    .set({ status, updatedAt: new Date() })
    .where(eq(messages.id, id))
    .returning({ id: messages.id });
  if (done.length) await db.insert(auditLog).values({ userId, action: status, entity: 'message', entityId: id });
  return done.length > 0;
}

export async function deleteMessage(db: AnyDb, id: string, userId: string | null): Promise<boolean> {
  const done = await db.delete(messages).where(eq(messages.id, id)).returning({ id: messages.id });
  if (done.length) await db.insert(auditLog).values({ userId, action: 'delete', entity: 'message', entityId: id });
  return done.length > 0;
}

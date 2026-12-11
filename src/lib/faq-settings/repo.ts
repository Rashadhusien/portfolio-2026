import { eq } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { auditLog, settings } from '@/db/schema';
import { FAQ_KEY, faqSettings, type FaqSettings } from './schema';

type AnyDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

export async function readFaq(db: AnyDb): Promise<FaqSettings | null> {
  const [row] = await db.select({ value: settings.value }).from(settings).where(eq(settings.key, FAQ_KEY)).limit(1);
  if (!row) return null;
  const parsed = faqSettings.safeParse(row.value);
  return parsed.success ? parsed.data : null;
}

export async function writeFaq(db: AnyDb, value: FaqSettings, userId: string | null, locale: string) {
  const now = new Date();
  await db
    .insert(settings)
    .values({ key: FAQ_KEY, value, updatedAt: now, updatedBy: userId })
    .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: now, updatedBy: userId } });
  await db.insert(auditLog).values({ userId, action: 'update', entity: 'faq', entityId: locale });
}

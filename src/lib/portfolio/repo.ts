import { eq } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { auditLog, settings } from '@/db/schema';
import { PORTFOLIO_KEY, portfolio, type Portfolio } from './schema';

type AnyDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

/** The stored lists, or null when there is no valid row yet. */
export async function readPortfolio(db: AnyDb): Promise<Portfolio | null> {
  const [row] = await db.select({ value: settings.value }).from(settings).where(eq(settings.key, PORTFOLIO_KEY)).limit(1);
  if (!row) return null;
  const parsed = portfolio.safeParse(row.value);
  return parsed.success ? parsed.data : null;
}

/** Saves already-validated lists and records who did it. */
export async function writePortfolio(db: AnyDb, value: Portfolio, userId: string | null, section: string) {
  const now = new Date();
  await db
    .insert(settings)
    .values({ key: PORTFOLIO_KEY, value, updatedAt: now, updatedBy: userId })
    .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: now, updatedBy: userId } });
  await db.insert(auditLog).values({ userId, action: 'update', entity: 'portfolio', entityId: section });
}

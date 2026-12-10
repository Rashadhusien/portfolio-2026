import { eq } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { auditLog, settings } from '@/db/schema';
import { SETTINGS_KEY, siteSettings, type SiteSettings } from './schema';

/** Any Drizzle Postgres database (Neon in the app, PGlite in tests). */
type AnyDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

/** The stored settings, or null when there is no valid row yet. */
export async function readSettings(db: AnyDb): Promise<SiteSettings | null> {
  const [row] = await db.select({ value: settings.value }).from(settings).where(eq(settings.key, SETTINGS_KEY)).limit(1);
  if (!row) return null;
  const parsed = siteSettings.safeParse(row.value);
  return parsed.success ? parsed.data : null;
}

/** Saves already-validated settings and records who did it. */
export async function writeSettings(db: AnyDb, value: SiteSettings, userId: string | null) {
  const now = new Date();
  await db
    .insert(settings)
    .values({ key: SETTINGS_KEY, value, updatedAt: now, updatedBy: userId })
    .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: now, updatedBy: userId } });
  await db.insert(auditLog).values({ userId, action: 'update', entity: 'settings', entityId: SETTINGS_KEY });
}

import { eq } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { auditLog, settings } from '@/db/schema';
import { PROJECTS_KEY, projects, type Projects } from './schema';

type AnyDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

export async function readProjects(db: AnyDb): Promise<Projects | null> {
  const [row] = await db.select({ value: settings.value }).from(settings).where(eq(settings.key, PROJECTS_KEY)).limit(1);
  if (!row) return null;
  const parsed = projects.safeParse(row.value);
  return parsed.success ? parsed.data : null;
}

/** Saves already-validated projects; `what` says what changed (a slug, or "order"). */
export async function writeProjects(db: AnyDb, value: Projects, userId: string | null, what: string) {
  const now = new Date();
  await db
    .insert(settings)
    .values({ key: PROJECTS_KEY, value, updatedAt: now, updatedBy: userId })
    .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: now, updatedBy: userId } });
  await db.insert(auditLog).values({ userId, action: 'update', entity: 'projects', entityId: what });
}

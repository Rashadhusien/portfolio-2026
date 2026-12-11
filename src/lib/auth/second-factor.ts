import 'server-only';
import { passkey as passkeyPlugin } from '@better-auth/passkey';
import { APIError, createAuthMiddleware, getSessionFromCtx } from 'better-auth/api';
import { eq, sql } from 'drizzle-orm';
import { getDb } from '@/db';
import { auditLog, passkey, session } from '@/db/schema';

export { markSecondFactor } from './second-factor-rules';

/*
 * Passkey as the SECOND step: GitHub first, then a passkey on top of that GitHub session.
 * - Until the first passkey is added, GitHub alone opens the dashboard (so one can be added).
 * - A passkey sign-in only counts when the request already carries a session of the same user,
 *   so a passkey alone never opens the dashboard. That new session is marked second_factor.
 * - With a passkey on the account, adding another one needs a second_factor session, and
 *   passkeys are removed only through the dashboard (deletePasskeyAction), not the plugin route.
 */

const ADD = new Set(['/passkey/generate-register-options', '/passkey/verify-registration']);
const BLOCKED = new Set(['/passkey/delete-passkey', '/passkey/update-passkey']);

export async function passkeyCount(userId: string): Promise<number> {
  const [row] = await getDb().select({ n: sql<number>`count(*)::int` }).from(passkey).where(eq(passkey.userId, userId));
  return row?.n ?? 0;
}

/** The plugin, set to this site (rpID/origin come from BETTER_AUTH_URL). */
export function passkeyAuth() {
  return passkeyPlugin({ rpName: 'Rashad Hussein · Admin' });
}

/** hooks.before: who may add, rename or delete passkeys through the plugin's routes. */
export const guardPasskeyRoutes = createAuthMiddleware(async (ctx) => {
  if (BLOCKED.has(ctx.path)) throw new APIError('FORBIDDEN', { message: 'Manage passkeys from the dashboard.' });
  if (!ADD.has(ctx.path)) return;
  const s = await getSessionFromCtx(ctx);
  if (!s) throw new APIError('UNAUTHORIZED');
  const second = (s.session as { secondFactor?: boolean }).secondFactor === true;
  if (!second && (await passkeyCount(s.user.id)) > 0) throw new APIError('FORBIDDEN', { message: 'Sign in with your passkey first.' });
});

/** hooks.after: adding the first passkey proves it, so the current session counts as two steps. */
export const afterPasskeyAdded = createAuthMiddleware(async (ctx) => {
  if (ctx.path !== '/passkey/verify-registration') return;
  const returned = ctx.context.returned;
  if (!returned || returned instanceof Error || (returned as { status?: number }).status) return;
  const s = await getSessionFromCtx(ctx);
  if (!s) return;
  await getDb().update(session).set({ secondFactor: true }).where(eq(session.id, s.session.id));
  await getDb().insert(auditLog).values({ userId: s.user.id, action: 'create', entity: 'passkey' });
});

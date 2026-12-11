import 'server-only';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { hasDb } from '@/db';
import { passkeyCount } from './second-factor';
import { getAuth, userIsAdmin } from './server';

export type Admin = { userId: string; name: string; image: string | null; passkeys: number };

/** Signed in with GitHub, on the list, but the account has a passkey that wasn't used yet. */
export type Pending = { userId: string; name: string };

/**
 * Data Access Layer: the real check. proxy.ts only looks for a cookie; every admin page and
 * every admin server action calls requireAdmin() before it reads or writes anything.
 */
export const getAuthState = cache(async (): Promise<{ admin: Admin } | { pending: Pending } | null> => {
  if (!hasDb()) return null;
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return null;
  if (!(await userIsAdmin(session.user.id))) return null;
  const passkeys = await passkeyCount(session.user.id);
  // With a passkey on the account, a GitHub-only session is half way: it can only finish the sign-in.
  if (passkeys > 0 && (session.session as { secondFactor?: boolean }).secondFactor !== true) {
    return { pending: { userId: session.user.id, name: session.user.name } };
  }
  return { admin: { userId: session.user.id, name: session.user.name, image: session.user.image ?? null, passkeys } };
});

export const getAdmin = cache(async (): Promise<Admin | null> => {
  const state = await getAuthState();
  return state && 'admin' in state ? state.admin : null;
});

/** For pages: sends visitors without an admin session to the sign-in page. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}

/** For server actions: throws instead of redirecting, so the form shows the error. */
export async function assertAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) throw new Error('Not allowed');
  return admin;
}

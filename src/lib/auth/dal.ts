import 'server-only';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { hasDb } from '@/db';
import { getAuth, userIsAdmin } from './server';

export type Admin = { userId: string; name: string; image: string | null };

/**
 * Data Access Layer: the real check. proxy.ts only looks for a cookie; every admin page and
 * every admin server action calls requireAdmin() before it reads or writes anything.
 */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  if (!hasDb()) return null;
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return null;
  if (!(await userIsAdmin(session.user.id))) return null;
  return { userId: session.user.id, name: session.user.name, image: session.user.image ?? null };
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

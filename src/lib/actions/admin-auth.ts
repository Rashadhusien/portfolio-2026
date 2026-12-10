'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAuth } from '@/lib/auth/server';
import { clientIp, isRateLimited } from '@/lib/ratelimit';

/** Starts GitHub sign-in (no client JS: the redirect URL comes back from the server). */
export async function signInWithGithub(): Promise<void> {
  if (await isRateLimited('login', await clientIp())) redirect('/admin/login?error=too_many');
  const res = await getAuth().api.signInSocial({
    body: { provider: 'github', callbackURL: '/admin', errorCallbackURL: '/admin/login' },
  });
  if (!res?.url) redirect('/admin/login?error=failed');
  redirect(res.url);
}

export async function signOut(): Promise<void> {
  await getAuth().api.signOut({ headers: await headers() });
  redirect('/admin/login');
}

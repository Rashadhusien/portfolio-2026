import { NextResponse, type NextRequest } from 'next/server';
import { getSessionCookie } from 'better-auth/cookies';
import { adminCsp } from '@/lib/security-headers';

/**
 * Runs on /admin only, so the public pages stay static and untouched.
 * 1. A fresh nonce and a strict CSP for every admin page.
 * 2. An optimistic check: no session cookie → the sign-in page. The real check is
 *    requireAdmin() in src/lib/auth/dal.ts, next to the data.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname !== '/admin/login' && !getSessionCookie(request)) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const csp = adminCsp(nonce);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', csp);
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

export const config = { matcher: ['/admin', '/admin/:path*'] };

/**
 * Security headers. Public pages are static, so their CSP can't use a per-request nonce:
 * it allows inline scripts (theme setup, JSON-LD, Next's own) but only from this site.
 * /admin is dynamic and gets a strict nonce CSP from src/proxy.ts.
 */
const isDev = process.env.NODE_ENV !== 'production';

const join = (d: Record<string, string>) =>
  Object.entries(d)
    .map(([k, v]) => `${k} ${v}`.trim())
    .join('; ');

export const publicCsp = join({
  'default-src': "'self'",
  'script-src': `'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  'style-src': "'self' 'unsafe-inline'",
  'img-src': "'self' data: blob: https:",
  'font-src': "'self' data:",
  'media-src': "'self'",
  'connect-src': "'self' https://vitals.vercel-insights.com",
  // Phase 28 plays YouTube videos (privacy mode) on the content pages.
  'frame-src': 'https://www.youtube-nocookie.com https://www.youtube.com',
  'object-src': "'none'",
  'base-uri': "'self'",
  'form-action': "'self'",
  'frame-ancestors': "'none'",
  'upgrade-insecure-requests': '',
});

export function adminCsp(nonce: string) {
  return join({
    'default-src': "'self'",
    'script-src': `'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''}`,
    'style-src': "'self' 'unsafe-inline'",
    'img-src': "'self' data: blob: https://avatars.githubusercontent.com https://*.public.blob.vercel-storage.com https://i.ytimg.com",
    'font-src': "'self' data:",
    // Pictures upload straight from the browser to Vercel Blob (with a token from /api/admin/upload).
    'connect-src': "'self' https://vercel.com https://*.blob.vercel-storage.com",
    'object-src': "'none'",
    'base-uri': "'self'",
    // Sign-in posts here, then goes on to GitHub.
    'form-action': "'self' https://github.com",
    'frame-ancestors': "'none'",
    'upgrade-insecure-requests': '',
  });
}

/** On every response. */
export const baseHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

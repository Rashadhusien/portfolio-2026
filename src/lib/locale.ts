import type { Locale } from './data';

export type { Locale };

/** Locale helpers with no dictionary data, so client code can import them without pulling in both languages. */
export const locales: Locale[] = ['en', 'ar'];

/** Prefix an internal path with the locale ("/content" → "/ar/content"). Hash links are left alone. */
export function localePath(locale: Locale, path: string): string {
  if (!path.startsWith('/')) return path;
  if (locale === 'en') return path;
  return path === '/' ? '/ar' : `/ar${path}`;
}

/** The same page in the other language. */
export function switchLocalePath(locale: Locale, pathname: string): string {
  // Prerendering the home page reports its path as "/index" (or "/ar/index"): that's "/".
  const path = pathname.replace(/\/index$/, '') || '/';
  if (locale === 'ar') return path.replace(/^\/ar(?=\/|$)/, '') || '/';
  return localePath('ar', path);
}

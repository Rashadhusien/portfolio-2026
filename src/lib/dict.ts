import * as en from './data';
import * as ar from './data.ar';
import type { Locale } from './data';

export type { Locale };

const build = (d: typeof en | typeof ar) => ({
  site: d.site,
  navLinks: d.navLinks,
  navbarLinks: d.navbarLinks,
  socialLinks: d.socialLinks,
  now: d.now,
  stack: d.stack,
  experience: d.experience,
  learning: d.learning,
  services: d.services,
  works: d.works,
  testimonials: d.testimonials,
  pillars: d.pillars,
  course: d.course,
  ui: d.ui,
});

export type Dict = ReturnType<typeof build>;

const dicts: Record<Locale, Dict> = { en: build(en), ar: build(ar) };

export const locales: Locale[] = ['en', 'ar'];

export function getDict(locale: Locale): Dict {
  return dicts[locale];
}

/** Prefix an internal path with the locale ("/content" → "/ar/content"). Hash links are left alone. */
export function localePath(locale: Locale, path: string): string {
  if (!path.startsWith('/')) return path;
  if (locale === 'en') return path;
  return path === '/' ? '/ar' : `/ar${path}`;
}

/** The same page in the other language. */
export function switchLocalePath(locale: Locale, pathname: string): string {
  if (locale === 'ar') return pathname.replace(/^\/ar(?=\/|$)/, '') || '/';
  return localePath('ar', pathname);
}

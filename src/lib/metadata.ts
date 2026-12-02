import type { Metadata } from 'next';
import { getDict, localePath, type Locale } from './dict';

/** Shared metadata for a locale; `path` is the English path of the page ("/", "/content"…). */
export function buildMetadata(
  locale: Locale,
  path: string,
  overrides: { title?: string; description?: string } = {},
): Metadata {
  const { site, ui } = getDict(locale);
  const title = overrides.title ?? ui.meta.title;
  const description = overrides.description ?? ui.meta.description;
  const url = localePath(locale, path);
  // Arabic share image is a static PNG (npm run og:ar); next/og can't shape Arabic.
  const image = locale === 'ar' ? '/og/ar/site.png' : '/opengraph-image';
  return {
    metadataBase: new URL(site.url),
    title,
    description,
    keywords: [
      'Rashad Hussein',
      'رشاد حسين',
      'front-end developer',
      'Next.js developer',
      'React developer',
      'freelance web developer',
      'web developer Egypt',
      'مطور ويب',
      'مطور مواقع مصر',
      'مطور Front-End',
      'GSAP animations',
      'portfolio',
    ],
    authors: [{ name: site.name, url: site.url }],
    creator: site.name,
    robots: { index: true, follow: true },
    alternates: {
      canonical: url,
      languages: { en: localePath('en', path), ar: localePath('ar', path), 'x-default': localePath('en', path) },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: site.name,
      type: 'website',
      locale: locale === 'ar' ? 'ar_EG' : 'en_US',
      alternateLocale: locale === 'ar' ? 'en_US' : 'ar_EG',
      images: [{ url: image, width: 1200, height: 630, alt: site.name }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

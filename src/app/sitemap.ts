import type { MetadataRoute } from 'next';
import { visiblePosts } from '@/content/blog/posts';
import { getDict, localePath, locales } from '@/lib/dict';

export default function sitemap(): MetadataRoute.Sitemap {
  const { site, works } = getDict('en');
  const pages: { path: string; priority: number; changeFrequency: 'monthly' | 'weekly' | 'yearly' }[] = [
    { path: '/', priority: 1, changeFrequency: 'monthly' },
    { path: '/content', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/work', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/contact', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/now', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/uses', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/cv', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/guestbook', priority: 0.5, changeFrequency: 'weekly' },
    ...(visiblePosts().length ? [{ path: '/blog', priority: 0.8, changeFrequency: 'weekly' as const }] : []),
    ...visiblePosts()
      .filter((p) => !p.draft)
      .map((p) => ({ path: `/blog/${p.slug}`, priority: 0.7, changeFrequency: 'yearly' as const })),
    ...works.map((w) => ({ path: `/work/${w.slug}`, priority: 0.8, changeFrequency: 'yearly' as const })),
  ];

  return pages.flatMap((p) =>
    locales.map((locale) => ({
      url: `${site.url}${localePath(locale, p.path) === '/' ? '/' : localePath(locale, p.path)}`,
      lastModified: new Date(),
      changeFrequency: p.changeFrequency,
      priority: locale === 'en' ? p.priority : p.priority - 0.05,
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [l, `${site.url}${localePath(l, p.path)}`])),
      },
    })),
  );
}

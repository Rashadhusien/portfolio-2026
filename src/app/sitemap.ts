import type { MetadataRoute } from 'next';
import { workCover } from '@/lib/data.common';
import { visiblePosts } from '@/lib/posts/live';
import { getRoadmaps } from '@/lib/content/live';
import { outEpisodes } from '@/lib/content/view';
import { getDict, localePath, locales } from '@/lib/dict';
import { getLiveWorks } from '@/lib/projects/live';

type Page = { path: string; priority: number; changeFrequency: 'monthly' | 'weekly' | 'yearly'; modified?: string; images?: string[] };

/** The newest of some YYYY-MM-DD dates, or nothing (better no date than a made-up one). */
const newest = (dates: (string | null | undefined)[]) => dates.filter((d): d is string => !!d).sort().at(-1);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = (await visiblePosts()).filter((p) => !p.draft);
  const roadmaps = await getRoadmaps();
  const { site } = getDict('en');
  const works = await getLiveWorks('en');
  const episodes = roadmaps.flatMap((r) => outEpisodes(r).map((e) => ({ r, e })));
  const abs = (src: string) => (src.startsWith('http') ? src : `${site.url}${src}`);

  const pages: Page[] = [
    { path: '/', priority: 1, changeFrequency: 'monthly' },
    { path: '/content', priority: 0.9, changeFrequency: 'weekly', modified: newest(episodes.map(({ e }) => e.publishedAt)) },
    { path: '/work', priority: 0.9, changeFrequency: 'monthly', images: works.map((w) => abs(workCover(w))) },
    { path: '/contact', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/now', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/uses', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/cv', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/guestbook', priority: 0.5, changeFrequency: 'weekly' },
    ...(posts.length ? [{ path: '/blog', priority: 0.8, changeFrequency: 'weekly' as const, modified: newest(posts.map((p) => p.date)) }] : []),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, priority: 0.7, changeFrequency: 'yearly' as const, modified: p.date })),
    ...works.map((w) => ({
      path: `/work/${w.slug}`,
      priority: 0.8,
      changeFrequency: 'yearly' as const,
      images: [...new Set([workCover(w), ...(w.gallery ?? []).map((g) => g.src)])].map(abs),
    })),
    ...roadmaps.map((r) => ({
      path: `/content/${r.slug}`,
      priority: 0.8,
      changeFrequency: 'weekly' as const,
      modified: newest(outEpisodes(r).map((e) => e.publishedAt)),
    })),
    ...episodes.map(({ r, e }) => ({
      path: `/content/${r.slug}/${e.slug}`,
      priority: 0.7,
      changeFrequency: 'monthly' as const,
      modified: e.publishedAt ?? undefined,
      images: e.youtubeId ? [`https://i.ytimg.com/vi/${e.youtubeId}/hqdefault.jpg`] : undefined,
    })),
  ];

  return pages.flatMap((p) =>
    locales.map((locale) => ({
      url: `${site.url}${localePath(locale, p.path) === '/' ? '/' : localePath(locale, p.path)}`,
      ...(p.modified ? { lastModified: p.modified } : {}),
      changeFrequency: p.changeFrequency,
      priority: locale === 'en' ? p.priority : p.priority - 0.05,
      ...(p.images?.length ? { images: p.images } : {}),
      alternates: {
        languages: { ...Object.fromEntries(locales.map((l) => [l, `${site.url}${localePath(l, p.path)}`])), 'x-default': `${site.url}${localePath('en', p.path)}` },
      },
    })),
  );
}

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { notFound } from 'next/navigation';
import { ViewTransition } from 'react';
import { Footer } from '@/components/design/Footer';
import { ShareBar } from '@/components/blog/ShareBar';
import { formatDate } from '@/lib/blog';
import { renderMarkdown } from '@/lib/markdown/render';
import { getPost, visiblePosts } from '@/lib/posts/live';
import { getDict, localePath, type Locale } from '@/lib/dict';
import { buildMetadata } from '@/lib/metadata';

export const postSlugs = async () => (await visiblePosts()).map((p) => ({ slug: p.slug }));

export async function postMetadata(locale: Locale, slug: string): Promise<Metadata> {
  const post = await getPost(slug);
  if (!post) return {};
  const { site } = getDict(locale);
  const meta = buildMetadata(locale, `/blog/${slug}`, {
    title: `${post.title[locale]} | ${site.name}`,
    description: post.description[locale],
  });
  // English posts use their own generated image (blog/[slug]/opengraph-image.tsx), so drop the
  // site image there. Arabic posts use the PNG from `npm run og:ar`, or the Arabic site image.
  const ownImage = locale === 'en';
  const arImage = `/og/ar/blog/${slug}.png`;
  const hasArImage = existsSync(join(/* turbopackIgnore: true */ process.cwd(), 'public', arImage));
  const { images: siteImages0, ...og } = meta.openGraph ?? {};
  const { images: twitterImages0, ...twitter } = meta.twitter ?? {};
  const siteImages = hasArImage ? [{ url: arImage, width: 1200, height: 630, alt: post.title[locale] }] : siteImages0;
  const twitterImages = hasArImage ? [arImage] : twitterImages0;
  return {
    ...meta,
    robots: post.draft ? { index: false, follow: false } : meta.robots,
    openGraph: { ...og, ...(ownImage ? {} : { images: siteImages }), type: 'article', publishedTime: post.date, tags: post.tags },
    twitter: { ...twitter, ...(ownImage ? {} : { images: twitterImages }) },
  };
}

export async function BlogPostPage({ locale, slug }: { locale: Locale; slug: string }) {
  const post = await getPost(slug);
  if (!post) notFound();

  const { ui, site } = getDict(locale);
  const t = ui.blog;
  const body = await renderMarkdown(post.body[locale]);
  const others = (await visiblePosts()).filter((p) => p.slug !== slug);
  const next = others[0];
  const otherLocale: Locale = locale === 'ar' ? 'en' : 'ar';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title[locale],
    description: post.description[locale],
    datePublished: post.date,
    inLanguage: locale,
    author: { '@type': 'Person', name: site.name, url: site.url },
    url: `${site.url}${localePath(locale, `/blog/${slug}`)}`,
  };

  return (
    <div id="app" className="relative min-h-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, String.fromCharCode(92) + 'u003c') }}
      />
      <main className="common-padding! pt-28! pb-20! md:pt-36!">
        <article className="mx-auto max-w-3xl">
          <NextLink
            href={localePath(locale, '/blog')}
            className="tap text-ink-muted hover:text-ink font-mono text-sm uppercase transition-colors"
          >
            {ui.arrow === '→' ? '←' : '→'} {t.back}
          </NextLink>

          <header className="border-line mt-8 border-b pb-10">
            <p className="text-ink-muted flex flex-wrap items-center gap-2 font-mono text-xs uppercase">
              <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
              <span aria-hidden="true">·</span>
              <span>{t.minutes(post.minutes?.[locale] ?? 1)}</span>
              {post.draft && <span className="bg-mustard text-ink rounded-full px-2 py-0.5">{t.draft}</span>}
            </p>
            <ViewTransition name={`post-title-${slug}`} share="morph" default="none">
              <h1 className="heading-2 mt-4 leading-[1.05] font-semibold">{post.title[locale]}</h1>
            </ViewTransition>
            <p className="text-ink-muted mt-5 text-xl leading-relaxed">{post.description[locale]}</p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {post.tags.map((tag) => (
                <span key={tag} className="border-line text-ink-muted rounded-full border px-3 py-1 font-mono text-xs">
                  {tag}
                </span>
              ))}
              <a
                href={localePath(otherLocale, `/blog/${slug}`)}
                hrefLang={otherLocale}
                lang={otherLocale}
                className="tap text-red-ink ms-auto text-sm font-semibold underline underline-offset-4"
              >
                {t.otherLang}
              </a>
            </div>
          </header>

          <div className="post-body mt-8">
            {body}
          </div>

          <ShareBar
            title={post.title[locale]}
            description={post.description[locale]}
            url={`${site.url}${localePath(locale, `/blog/${slug}`)}`}
          />

          <aside className="bg-mustard text-ink mt-16 flex flex-col justify-between gap-6 rounded-[var(--radius-card)] p-8 sm:flex-row sm:items-center">
            <p className="heading-4 font-display font-semibold">{t.cta}</p>
            <NextLink
              href={localePath(locale, '/contact')}
              className="bg-ink text-paper hover:bg-red shrink-0 rounded-full px-6 py-3 text-sm font-semibold uppercase transition-colors"
            >
              {t.ctaButton} {ui.arrow}
            </NextLink>
          </aside>

          {next && (
            <NextLink
              href={localePath(locale, `/blog/${next.slug}`)}
              data-cursor="read"
              className="group bg-ink text-paper mt-6 block rounded-[var(--radius-card)] p-8"
            >
              <p className="text-tone-300 font-mono text-xs uppercase">
                {t.next} {ui.arrow}
              </p>
              <p className="heading-4 font-display mt-2 font-semibold transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                {next.title[locale]}
              </p>
            </NextLink>
          )}
        </article>
      </main>
      <Footer />
    </div>
  );
}

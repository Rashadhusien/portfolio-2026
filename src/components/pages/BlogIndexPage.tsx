import type { Metadata } from 'next';
import { ViewTransition } from 'react';
import NextLink from 'next/link';
import { visiblePosts } from '@/lib/posts/live';
import { Footer } from '@/components/design/Footer';
import { LifeGrid } from '@/components/design/LifeGrid';
import { formatDate } from '@/lib/blog';
import { getDict, localePath, type Locale } from '@/lib/dict';
import { buildMetadata } from '@/lib/metadata';

export function blogIndexMetadata(locale: Locale): Metadata {
  const { ui } = getDict(locale);
  const meta = buildMetadata(locale, '/blog', { title: ui.blog.metaTitle, description: ui.blog.metaDescription });
  return {
    ...meta,
    alternates: {
      ...meta.alternates,
      types: { 'application/rss+xml': localePath(locale, '/rss.xml') },
    },
  };
}

export async function BlogIndexPage({ locale }: { locale: Locale }) {
  const { ui } = getDict(locale);
  const t = ui.blog;
  const posts = await visiblePosts();
  const [first, ...rest] = posts;

  return (
    <div id="app" className="relative min-h-full">
      <main className="common-padding! pt-28! pb-20! md:pt-36!">
        <header className="border-line grid grid-cols-12 gap-y-6 border-b pb-10">
          <div className="col-span-full lg:col-span-8">
            <p className="text-ink-muted font-mono text-sm uppercase">( {t.label} )</p>
            <h1 className="heading-1 mt-4 leading-[0.95] font-semibold">{t.title}</h1>
          </div>
          <div className="col-span-full flex flex-col justify-end gap-4 lg:col-span-4">
            <p className="heading-6 leading-relaxed">{t.intro}</p>
            <a
              href={localePath(locale, '/rss.xml')}
              className="tap border-ink hover:bg-ink hover:text-paper w-fit justify-center rounded-full border px-4 py-1.5 font-mono text-xs uppercase transition-colors"
            >
              {t.rss} ↗
            </a>
          </div>
        </header>

        {!first ? (
          <div className="bg-night text-paper relative mt-12 overflow-hidden rounded-[var(--radius-cam)] p-10 md:p-16">
            <LifeGrid theme="ink" liveOpacity={0.4} density={0.2} fps={4} className="absolute inset-0 size-full opacity-60" />
            <p className="heading-3 relative font-semibold">{t.empty}</p>
          </div>
        ) : (
          <>
            {/* Latest post */}
            <NextLink
              href={localePath(locale, `/blog/${first.slug}`)}
              data-cursor="read"
              className="group bg-ink text-paper relative mt-12 block overflow-hidden rounded-[var(--radius-cam)] p-8 md:p-14"
            >
              <LifeGrid
                theme="ink"
                liveOpacity={0.3}
                density={0.16}
                fps={4}
                className="pointer-events-none absolute inset-0 size-full opacity-50"
              />
              <div className="relative max-w-3xl">
                <PostMeta locale={locale} slug={first.slug} minutes={first.minutes?.[locale]} date={first.date} draft={first.draft} dark />
                <ViewTransition name={`post-title-${first.slug}`} share="morph" default="none">
                  <h2 className="heading-2 mt-4 leading-tight font-semibold">{first.title[locale]}</h2>
                </ViewTransition>
                <p className="text-tone-300 mt-4 text-lg leading-relaxed">{first.description[locale]}</p>
                <span className="bg-red text-on-red mt-8 inline-block rounded-full px-5 py-2.5 text-sm font-semibold uppercase transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                  {t.read} {ui.arrow}
                </span>
              </div>
            </NextLink>

            {rest.length > 0 && (
              <ul className="mt-6 grid gap-6 md:grid-cols-2">
                {rest.map((p) => (
                  <li key={p.slug}>
                    <NextLink
                      href={localePath(locale, `/blog/${p.slug}`)}
                      data-cursor="read"
                      className="group bg-paper-raised border-line hover:border-ink flex h-full flex-col justify-between gap-8 rounded-[var(--radius-card)] border p-7 transition-colors"
                    >
                      <div>
                        <PostMeta locale={locale} slug={p.slug} minutes={p.minutes?.[locale]} date={p.date} draft={p.draft} />
                        <ViewTransition name={`post-title-${p.slug}`} share="morph" default="none">
                          <h2 className="heading-4 font-display mt-3 leading-snug font-semibold">{p.title[locale]}</h2>
                        </ViewTransition>
                        <p className="text-ink-muted mt-3 leading-relaxed">{p.description[locale]}</p>
                      </div>
                      <ul className="flex flex-wrap gap-1.5">
                        {p.tags.map((tag) => (
                          <li key={tag} className="border-line text-ink-muted rounded-full border px-3 py-1 font-mono text-xs">
                            {tag}
                          </li>
                        ))}
                      </ul>
                    </NextLink>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

export function PostMeta({
  locale,
  minutes,
  date,
  draft,
  dark = false,
}: {
  locale: Locale;
  slug?: string;
  minutes?: number;
  date: string;
  draft?: boolean;
  dark?: boolean;
}) {
  const t = getDict(locale).ui.blog;
  return (
    <p className={`flex flex-wrap items-center gap-2 font-mono text-xs uppercase ${dark ? 'text-tone-300' : 'text-ink-muted'}`}>
      <time dateTime={date}>{formatDate(date, locale)}</time>
      {minutes && (
        <>
          <span aria-hidden="true">·</span>
          <span>{t.minutes(minutes)}</span>
        </>
      )}
      {draft && <span className="bg-mustard text-ink rounded-full px-2 py-0.5">{t.draft}</span>}
    </p>
  );
}

import NextLink from 'next/link';
import { ViewTransition } from 'react';
import { visiblePosts } from '@/lib/posts/live';
import { PostMeta } from '@/components/pages/BlogIndexPage';
import { getDict, localePath, type Locale } from '@/lib/dict';

/** Home page: the latest posts as an editorial list. Renders nothing until a post is visible. */
export async function BlogTeaser({ locale }: { locale: Locale }) {
  const posts = (await visiblePosts()).slice(0, 3);
  if (!posts.length) return null;
  const { ui } = getDict(locale);
  const t = ui.blog;

  return (
    <section id="blog" className="common-padding! relative py-[8%]!">
      <div className="border-line grid grid-cols-12 gap-y-6 border-b pb-10">
        <h2 className="heading-2 sm:heading-1 col-span-full leading-[0.95] font-semibold lg:col-span-8">
          {t.title}
        </h2>
        <div className="col-span-full flex flex-col justify-end gap-4 lg:col-span-4 lg:items-end lg:text-end">
          <p className="heading-6 text-ink-muted text-nowrap uppercase">( {t.label} )</p>
          <p className="text-ink-muted max-w-sm leading-relaxed">{t.intro}</p>
        </div>
      </div>

      <ol>
        {posts.map((p, i) => (
          <li key={p.slug} className="border-line border-b">
            <NextLink
              href={localePath(locale, `/blog/${p.slug}`)}
              data-cursor="read"
              className="group grid grid-cols-12 items-baseline gap-x-6 gap-y-3 py-8 md:py-10"
            >
              <span className="text-ink-muted col-span-2 font-mono text-sm md:col-span-1">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="col-span-10 md:col-span-7">
                <ViewTransition name={`post-title-${p.slug}`} share="morph" default="none">
                  <h3 className="heading-3 font-display group-hover:text-red-ink leading-tight font-semibold transition-colors">
                    {p.title[locale]}
                  </h3>
                </ViewTransition>
                <p className="text-ink-muted mt-3 max-w-2xl leading-relaxed">{p.description[locale]}</p>
              </div>
              <div className="col-span-10 col-start-3 flex items-center justify-between gap-4 md:col-span-4 md:col-start-auto md:flex-col md:items-end">
                <PostMeta locale={locale} slug={p.slug} minutes={p.minutes?.[locale]} date={p.date} />
                <span
                  aria-hidden="true"
                  className="bg-ink text-paper group-hover:bg-red grid size-12 place-items-center rounded-full text-xl transition-[background-color,translate] group-hover:-translate-y-1 rtl:-scale-x-100"
                >
                  →
                </span>
              </div>
            </NextLink>
          </li>
        ))}
      </ol>

      <NextLink
        href={localePath(locale, '/blog')}
        className="border-ink hover:bg-ink hover:text-paper mt-10 inline-block rounded-full border px-6 py-3 text-sm font-semibold uppercase transition-colors"
      >
        {t.back} {ui.arrow}
      </NextLink>
    </section>
  );
}

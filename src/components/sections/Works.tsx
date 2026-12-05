'use client';

import { ViewTransition } from 'react';
import NextLink from 'next/link';
import { SplitText } from '@/components/SplitText';
import { ScreenCard } from '@/components/design/ScreenCard';
import { pad, WorkCard, WorkTags } from '@/components/work/WorkCard';
import { workCover } from '@/lib/data.common';
import { useDict } from '@/lib/i18n-client';

/**
 * Home page projects. Cards show screenshots only (no video), so the home page stays light;
 * the screen recording plays on the project's own page.
 */
export function Works() {
  const { works, ui, href } = useDict();
  const t = ui.works;
  const [featured, ...rest] = works;

  return (
    <section id="works" className="common-padding! relative pt-[8%]! pb-[6%]!">
      <div className="border-line grid grid-cols-12 gap-y-6 border-b pb-10">
        <h2 className="sr-only">{t.srTitle}</h2>
        <SplitText
          id="selectedWorks"
          reveal
          text={t.title}
          isFancyFont
          ariaHidden
          className="font-display col-span-full text-[clamp(3rem,6.2vw,7.5rem)] leading-[0.95] font-semibold tracking-[-0.02em] lg:col-span-8"
        />
        <div
          id="selected-works-text"
          data-reveal="fade"
          className="col-span-full flex flex-col justify-end gap-3 lg:col-span-4"
        >
          <p className="heading-6 text-ink-muted uppercase">
            ( <span className="text-red-ink">{pad(works.length)}</span> {t.label} )
          </p>
          <p className="heading-5 leading-snug text-balance">{t.intro}</p>
        </div>
      </div>

      {/* Mouse users see a "view" cursor over the projects (design/Cursor.tsx) */}
      <div data-cursor="view">
        {/* Featured project */}
        <article data-reveal className="work-card mt-12">
          <NextLink
            href={href(`/work/${featured.slug}`)}
            aria-label={`${featured.name} — ${t.caseAria}`}
            className="group bg-red text-on-red grid grid-cols-12 items-center gap-y-8 overflow-hidden rounded-[var(--radius-cam)] p-6 md:p-10 lg:gap-x-10"
          >
            <div className="works-featured-screen col-span-full lg:col-span-7">
              <ViewTransition name={`work-screen-${featured.slug}`} share="morph" default="none">
                <ScreenCard
                  url={featured.url}
                  cover={workCover(featured)}
                  label={`${featured.name} — ${t.preview}`}
                  sizes="(min-width: 64rem) 55vw, 100vw"
                  className="w-full transition-transform duration-700 [@media(hover:hover)]:group-hover:-rotate-1 [@media(hover:hover)]:group-hover:scale-[1.02]"
                />
              </ViewTransition>
            </div>
            <div className="col-span-full flex flex-col gap-5 lg:col-span-5">
              <p className="flex items-center gap-3 font-mono text-sm text-white/80 uppercase">
                <span dir="ltr">01 / {pad(works.length)}</span>
                <span className="h-px flex-1 bg-white/30" />
                <span>{featured.year}</span>
              </p>
              <ViewTransition name={`work-title-${featured.slug}`} share="morph" default="none">
                <h3 className="heading-2 leading-[1.02] font-semibold">{featured.name}</h3>
              </ViewTransition>
              <p className="font-mono text-xs tracking-wider text-white/80 uppercase">{featured.category}</p>
              <p className="text-base leading-relaxed text-white/90">{featured.summary}</p>
              <WorkTags work={featured} dark />
              <span className="bg-paper text-ink mt-2 inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold uppercase transition-transform [@media(hover:hover)]:group-hover:translate-x-1 rtl:[@media(hover:hover)]:group-hover:-translate-x-1">
                {t.readCase} {ui.arrow}
              </span>
            </div>
          </NextLink>
        </article>

        {/* The rest */}
        {/* Phones: the rest sit in one row you swipe, so the section stays short. */}
        <div className={`swipe-row mt-2 md:mx-0 md:mt-6 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:p-0 ${rest.length === 3 ? 'lg:grid-cols-3' : ''}`}>
          {rest.map((work, i) => (
            <WorkCard
              key={work.slug}
              work={work}
              number={i + 2}
              href={href(`/work/${work.slug}`)}
              t={t}
              arrow={ui.arrow}
              className="w-[82%] shrink-0 snap-start md:w-auto"
              sizes={rest.length === 3 ? '(min-width: 64rem) 30vw, (min-width: 48rem) 45vw, 82vw' : '(min-width: 48rem) 45vw, 82vw'}
            />
          ))}
        </div>
      </div>

      <div data-reveal="fade" className="mt-10 flex justify-center md:mt-14">
        <NextLink
          href={href('/work')}
          className="border-ink inline-flex min-h-12 items-center gap-2 rounded-full border px-7 text-sm font-semibold uppercase transition-colors [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-paper"
        >
          {t.all} {ui.arrow}
        </NextLink>
      </div>
    </section>
  );
}

import { ViewTransition } from 'react';
import NextLink from 'next/link';
import { ScreenCard } from '@/components/design/ScreenCard';
import { workCover, type Work } from '@/lib/data.common';

export const pad = (n: number) => String(n).padStart(2, '0');

export function WorkTags({ work, dark = false }: { work: Work; dark?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {work.tags.map((tag) => (
        <li
          key={tag}
          className={`rounded-full border px-3 py-1 font-mono text-xs ${
            dark ? 'border-white/30 text-white/85' : 'border-line text-ink-muted'
          }`}
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}

type WorkCardProps = {
  work: Work;
  /** Position shown as 01, 02… */
  number: number;
  href: string;
  t: { caseAria: string; preview: string };
  arrow: string;
  /** Image `sizes` for the screenshot, mobile first. */
  sizes: string;
  className?: string;
};

/** A project in a grid: the screenshot (no video, so lists stay light), name, category, year and tags. */
export function WorkCard({ work, number, href, t, arrow, sizes, className }: WorkCardProps) {
  return (
    <article data-reveal className={`work-card ${className ?? ''}`}>
      <NextLink href={href} aria-label={`${work.name} — ${t.caseAria}`} className="group block">
        <div className="bg-tone-200 rounded-[var(--radius-cam)] p-[6%] transition-colors duration-500 [@media(hover:hover)]:group-hover:bg-ink">
          <ViewTransition name={`work-screen-${work.slug}`} share="morph" default="none">
            <ScreenCard
              url={work.url}
              cover={workCover(work)}
              label={`${work.name} — ${t.preview}`}
              sizes={sizes}
              className="w-full transition-transform duration-700 [@media(hover:hover)]:group-hover:-rotate-1 [@media(hover:hover)]:group-hover:scale-[1.02]"
            />
          </ViewTransition>
        </div>
        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-ink-muted font-mono text-xs tracking-wider uppercase">
              {pad(number)} · {work.category}
            </p>
            <h3 className="heading-3 mt-1 leading-tight font-semibold">
              {work.name}
              <span className="text-red ms-2 inline-block transition-transform [@media(hover:hover)]:group-hover:translate-x-1 rtl:[@media(hover:hover)]:group-hover:-translate-x-1">
                {arrow}
              </span>
            </h3>
          </div>
          <span className="text-ink-muted font-mono text-sm">{work.year}</span>
        </div>
        <div className="mt-3">
          <WorkTags work={work} />
        </div>
      </NextLink>
    </article>
  );
}

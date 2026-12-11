import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { Testimonial } from '@/lib/data';
import { getDict, localePath, type Locale } from '@/lib/dict';
import { getLivePortfolio } from '@/lib/portfolio/live';

const AVATAR_COLORS = ['bg-teal text-white', 'bg-mustard text-ink', 'bg-red text-on-red'];

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('');
}

function Avatar({ q, i, size = 'size-12' }: { q: Testimonial; i: number; size?: string }) {
  if (q.profile) {
    return (
      <Image
        src={q.profile}
        alt=""
        width={112}
        height={112}
        className={`${size} shrink-0 rounded-full object-cover object-top grayscale transition-[filter] duration-500 [@media(hover:hover)]:group-hover:grayscale-0`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${size} ${AVATAR_COLORS[i % AVATAR_COLORS.length]} font-display grid shrink-0 place-items-center rounded-full text-lg font-semibold`}
    >
      {initials(q.author)}
    </span>
  );
}

// Cards tilt a little as they rise in (CSS reveal, see globals.css).
const tilt = (i: number) => ({ '--reveal-rotate': i % 2 ? '1.5deg' : '-1.5deg' }) as CSSProperties;

/** Server Component: the quote cards use CSS scroll reveals, so no JS ships for this section. */
export async function People({ locale }: { locale: Locale }) {
  const { ui } = getDict(locale);
  const { testimonials } = await getLivePortfolio(locale);
  const href = (path: string) => localePath(locale, path);
  const t = ui.testimonials;
  const clients = testimonials.filter((q) => q.client);
  const peers = testimonials.filter((q) => !q.client);

  return (
    <section id="testimonials-section" className="common-padding! relative mx-auto overflow-y-clip pb-[8%]!">
      <div className="border-line grid w-full grid-cols-12 gap-y-6 border-b pb-10">
        <h2 className="heading-2 sm:heading-1 col-span-full leading-[0.95] font-semibold lg:col-span-8">
          {t.title[0]} <br />
          {t.title[1]}
        </h2>
        <div className="col-span-full flex flex-col justify-end gap-3 lg:col-span-4">
          <p className="heading-6 text-ink-muted uppercase">( {t.label} )</p>
          <p className="text-ink-muted text-base leading-relaxed">{t.intro}</p>
        </div>
      </div>

      {/* Clients */}
      <p className="mt-12 flex justify-between gap-4 font-mono text-xs tracking-wider uppercase">
        <span className="text-red-ink">{t.fromClients}</span>
        <span aria-hidden="true" className="text-ink-muted normal-case md:hidden">{t.swipe} {ui.arrow}</span>
      </p>
      <ul className="swipe-row mt-1 md:mx-0 md:mt-4 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:p-0">
        {clients.map((q, i) => (
          <li
            key={q.author}
            data-reveal
            style={tilt(i)}
            className={`quote-card group relative flex flex-col justify-between gap-10 rounded-[var(--radius-cam)] w-[85%] shrink-0 snap-start p-8 transition-[translate] duration-500 md:w-auto md:p-10 [@media(hover:hover)]:hover:-translate-y-1 ${
              i % 2 ? 'bg-red text-on-red' : 'bg-ink text-paper'
            }`}
          >
            <span aria-hidden="true" className="font-display absolute -top-6 start-8 text-8xl leading-none text-mustard select-none">
              &ldquo;
            </span>
            <blockquote className="font-display heading-4 mt-6 leading-snug font-medium text-balance">{q.quote}</blockquote>
            <footer className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Avatar q={q} i={i + 1} size="size-14" />
                <div>
                  <p className="font-semibold">{q.author}</p>
                  <p className="text-sm opacity-75">{q.position}</p>
                </div>
              </div>
              <span className="rounded-full border border-current/30 px-3 py-1 font-mono text-xs uppercase opacity-90">
                {q.relation}
              </span>
            </footer>
          </li>
        ))}
      </ul>

      {/* People I worked with */}
      <p className="mt-10 flex justify-between gap-4 font-mono text-xs tracking-wider uppercase md:mt-14">
        <span className="text-ink-muted">{t.fromPeers}</span>
        <span aria-hidden="true" className="text-ink-muted normal-case md:hidden">{t.swipe} {ui.arrow}</span>
      </p>
      <ul className="swipe-row mt-1 md:mx-0 md:mt-4 md:block md:columns-2 md:gap-5 md:overflow-visible md:p-0 md:[column-fill:_balance] lg:columns-3">
        {peers.map((q, i) => (
          <li
            key={q.author}
            data-reveal
            style={tilt(i)}
            className="quote-card group bg-paper-raised border-line w-[85%] shrink-0 snap-start break-inside-avoid md:mb-5 md:w-auto rounded-[var(--radius-card)] border p-7"
          >
            <span aria-hidden="true" className="font-display text-red block text-5xl leading-none select-none">
              &ldquo;
            </span>
            <blockquote className="mt-2 text-base leading-relaxed">{q.quote}</blockquote>
            <footer className="border-line mt-6 flex items-center gap-3 border-t pt-5">
              <Avatar q={q} i={i} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{q.author}</p>
                <p className="text-ink-muted text-sm">
                  {q.position}
                  {q.relation ? ` · ${q.relation}` : ''}
                </p>
              </div>
              {q.link && (
                <a
                  href={q.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${q.author} — ${t.onLinkedIn}`}
                  className="border-line [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-paper grid size-11 shrink-0 place-items-center rounded-full border font-mono text-xs font-bold transition-colors"
                >
                  in
                </a>
              )}
            </footer>
          </li>
        ))}
      </ul>

      {/* Invitation */}
      <div data-reveal className="quote-card bg-mustard text-ink mt-8 md:mt-5 flex flex-col justify-between gap-8 rounded-[var(--radius-card)] p-8 md:p-10 lg:flex-row lg:items-center">
        <p className="heading-3 font-display max-w-[24ch] leading-tight font-semibold">{t.invite}</p>
        <a
          href={href('/contact')}
          className="bg-ink text-paper [@media(hover:hover)]:hover:bg-red inline-flex min-h-12 items-center shrink-0 self-start rounded-full px-6 text-sm font-semibold uppercase transition-colors lg:self-center"
        >
          {t.inviteCta} {ui.arrow}
        </a>
      </div>
    </section>
  );
}

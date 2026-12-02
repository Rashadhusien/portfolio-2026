'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import type { Testimonial } from '@/lib/data';
import { useDict } from '@/lib/i18n-client';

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
        className={`${size} shrink-0 rounded-full object-cover object-top grayscale transition-[filter] duration-500 group-hover:grayscale-0`}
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

export function People() {
  const ref = useRef<HTMLElement>(null);
  const { testimonials, ui, href } = useDict();
  const t = ui.testimonials;
  const clients = testimonials.filter((q) => q.client);
  const peers = testimonials.filter((q) => !q.client);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>('.quote-card').forEach((card, i) => {
        gsap.from(card, {
          y: 50,
          opacity: 0,
          rotate: i % 2 ? 1.5 : -1.5,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 88%', once: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="testimonials-section" className="common-padding! relative mx-auto overflow-y-clip pb-[8%]!">
      <div className="border-line grid w-full grid-cols-12 gap-y-6 border-b pb-10">
        <h2 className="heading-1 max-sm:heading-2 col-span-full leading-[0.95] font-semibold lg:col-span-8">
          {t.title[0]} <br />
          {t.title[1]}
        </h2>
        <div className="col-span-full flex flex-col justify-end gap-3 lg:col-span-4">
          <p className="heading-6 text-ink-muted uppercase">( {t.label} )</p>
          <p className="text-ink-muted text-base leading-relaxed">{t.intro}</p>
        </div>
      </div>

      {/* Clients */}
      <p className="text-red-ink mt-12 font-mono text-xs tracking-wider uppercase">{t.fromClients}</p>
      <ul className="mt-4 grid gap-5 md:grid-cols-2">
        {clients.map((q, i) => (
          <li
            key={q.author}
            className={`quote-card group relative flex flex-col justify-between gap-10 rounded-[var(--radius-cam)] p-8 transition-[translate] duration-500 hover:-translate-y-1 md:p-10 ${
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
      <p className="text-ink-muted mt-14 font-mono text-xs tracking-wider uppercase">{t.fromPeers}</p>
      <ul className="mt-4 gap-5 [column-fill:_balance] md:columns-2 lg:columns-3">
        {peers.map((q, i) => (
          <li
            key={q.author}
            className="quote-card group bg-paper-raised border-line mb-5 break-inside-avoid rounded-[var(--radius-card)] border p-7"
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
                  className="border-line hover:border-ink hover:bg-ink hover:text-paper grid size-9 shrink-0 place-items-center rounded-full border font-mono text-xs font-bold transition-colors"
                >
                  in
                </a>
              )}
            </footer>
          </li>
        ))}
      </ul>

      {/* Invitation */}
      <div className="quote-card bg-mustard text-ink mt-5 flex flex-col justify-between gap-8 rounded-[var(--radius-card)] p-8 md:p-10 lg:flex-row lg:items-center">
        <p className="heading-3 font-display max-w-[24ch] leading-tight font-semibold">{t.invite}</p>
        <a
          href={href('/contact')}
          className="bg-ink text-paper hover:bg-red shrink-0 self-start rounded-full px-6 py-3 text-sm font-semibold uppercase transition-colors lg:self-center"
        >
          {t.inviteCta} {ui.arrow}
        </a>
      </div>
    </section>
  );
}

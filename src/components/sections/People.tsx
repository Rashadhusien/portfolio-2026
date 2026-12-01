'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { site, testimonials } from '@/lib/data';

export function People() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from('.quote-card', {
        y: 60,
        opacity: 0,
        rotate: (i) => (i % 2 ? 2 : -2),
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.15,
        scrollTrigger: { trigger: '.quote-grid', start: 'top 80%', once: true },
      });
      gsap.from('.quote-mark', {
        scale: 0,
        rotate: -30,
        duration: 0.6,
        ease: 'back.out(2.5)',
        stagger: 0.15,
        delay: 0.4,
        scrollTrigger: { trigger: '.quote-grid', start: 'top 80%', once: true },
      });
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="testimonials-section"
      className="common-padding! relative mx-auto overflow-y-clip pb-[8%]!"
    >
      <div className="border-line grid w-full grid-cols-12 gap-y-6 border-b pb-10">
        <h2 className="heading-1 max-sm:heading-2 col-span-full leading-[0.95] font-semibold lg:col-span-8">
          Don&apos;t take my <br />
          word for it /
        </h2>
        <div className="col-span-full flex flex-col justify-end gap-3 lg:col-span-4">
          <p className="heading-6 text-ink-muted uppercase">( Testimonials )</p>
          <p className="text-ink-muted text-base leading-relaxed">
            What people I&apos;ve worked with say about working together.
          </p>
        </div>
      </div>

      <ul className="quote-grid mt-12 grid gap-5 lg:grid-cols-3">
        {testimonials.map((t, i) => (
          <li
            key={t.author}
            className={`quote-card group relative flex flex-col justify-between gap-10 rounded-[var(--radius-card)] p-8 transition-[translate] duration-500 hover:-translate-y-1 md:p-10 ${
              i === 0 ? 'bg-ink text-paper lg:col-span-2' : 'bg-paper-raised border-line border'
            }`}
          >
            <span
              aria-hidden="true"
              className="quote-mark font-display text-red absolute -top-6 left-8 text-8xl leading-none select-none"
            >
              &ldquo;
            </span>
            <blockquote
              className={`font-display mt-6 leading-snug font-medium text-balance ${
                i === 0 ? 'heading-4' : 'heading-5'
              }`}
            >
              {t.quote}
            </blockquote>

            <footer className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Image
                  src={t.profile}
                  alt=""
                  width={112}
                  height={112}
                  className="size-14 rounded-full object-cover object-top grayscale transition-[filter] duration-500 group-hover:grayscale-0"
                />
                <div>
                  <p className="font-semibold">{t.author}</p>
                  <p className={`text-sm ${i === 0 ? 'text-night-muted' : 'text-ink-muted'}`}>
                    {t.position}
                  </p>
                </div>
              </div>
              <ul className="flex flex-wrap gap-2">
                {t.tags.map((tag) => (
                  <li
                    key={tag}
                    className={`rounded-full border px-3 py-1 font-mono text-xs uppercase ${
                      i === 0 ? 'border-night-line text-tone-300' : 'border-line text-ink-muted'
                    }`}
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </footer>
          </li>
        ))}

        {/* Invitation card */}
        <li className="quote-card bg-mustard text-ink flex flex-col justify-between gap-8 rounded-[var(--radius-card)] p-8 md:p-10 lg:col-span-3 lg:flex-row lg:items-center">
          <p className="heading-3 font-display max-w-[24ch] leading-tight font-semibold">
            Worked with me, or want to be the next story here?
          </p>
          <a
            href={site.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-ink text-paper hover:bg-red shrink-0 self-start rounded-full px-6 py-3 text-sm font-semibold uppercase transition-colors lg:self-center"
          >
            Let&apos;s talk ↗
          </a>
        </li>
      </ul>
    </section>
  );
}

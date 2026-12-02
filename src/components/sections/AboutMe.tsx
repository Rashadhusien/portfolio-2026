'use client';

import Image from 'next/image';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Button } from '@/components/common/Button';
import { SplitText } from '@/components/SplitText';
import { animateAboutMeSectionLeave, animateSplitText, xToZero } from '@/lib/animations';
import { useDict } from '@/lib/i18n-client';

export function AboutMe() {
  const { experience, site, stack, works, ui } = useDict();
  const t = ui.about;
  const stats = [
    { value: 2023, label: t.stats[0], from: 2015 },
    { value: experience.length, label: t.stats[1], from: 0 },
    { value: works.length, label: t.stats[2], from: 0 },
  ];
  useGSAP(() => {
    animateSplitText('#little-bit-about-me .letters', '#little-bit-about-me', 1, 0.01, 0, () => {
      xToZero('#down-arrow-2');
    });
    animateAboutMeSectionLeave('#about-me-section');

    // Stat numbers count up once they scroll into view.
    gsap.utils.toArray<HTMLElement>('.about-stat-value').forEach((el) => {
      const to = Number(el.dataset.to);
      const counter = { v: Number(el.dataset.from) };
      el.textContent = String(counter.v);
      gsap.to(counter, {
        v: to,
        duration: 1.4,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        onUpdate: () => {
          el.textContent = String(Math.round(counter.v));
        },
      });
    });

    gsap.from('.about-chip', {
      y: 16,
      opacity: 0,
      duration: 0.5,
      ease: 'power2.out',
      stagger: 0.03,
      scrollTrigger: { trigger: '#about-stack', start: 'top 85%', once: true },
    });
  });

  return (
    <section
      id="about-me-section"
      className="common-padding! text-tone-200 bg-night relative z-10 overflow-y-clip rounded-3xl pb-[6%]! shadow-2xl will-change-auto sm:mt-0"
    >
      <div className="md:column-gap! grid grid-cols-12">
        <div className="hidden! sm:block! overflow-hidden md:col-span-4">
          <svg
            id="down-arrow-2"
            stroke="currentColor"
            fill="none"
            strokeWidth="1.25"
            viewBox="6 6 12 12"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="hidden! sm:block! text-red m-0 size-20 -translate-x-full p-0"
            aria-hidden="true"
          >
            <line x1="7" y1="7" x2="17" y2="17" />
            <polyline points="17 7 17 17 7 17" />
          </svg>
        </div>

        <h2 className="sr-only">{t.srTitle}</h2>
        <SplitText
          id="little-bit-about-me"
          text={t.title}
          isFancyFont
          ariaHidden
          className="heading-1-alt lg:heading-1 section-heading text-paper col-span-full leading-[0.95] font-semibold md:col-span-8 md:col-start-6"
        />
      </div>

      <div className="md:column-gap! mt-12 grid grid-cols-12 gap-y-12">
        {/* Photo — brand FaceCam frame */}
        <figure className="col-span-full md:col-span-4">
          <div className="relative overflow-hidden rounded-[var(--radius-cam)] shadow-[var(--shadow-card)]">
            <Image
              src="/images/profile.webp"
              alt="Rashad Hussein"
              sizes="(min-width: 768px) 33vw, 100vw"
              width={600}
              height={800}
              className="aspect-[3/4] w-full object-cover object-top grayscale transition-[filter] duration-700 hover:grayscale-0"
            />
            <span className="bg-paper text-ink absolute bottom-4 left-4 flex items-center gap-2 rounded-full px-3 py-1.5 font-mono text-xs">
              <span className="bg-red rh-cursor-blink inline-block size-2 rounded-[var(--radius-cell)]" />
              {t.place}
            </span>
          </div>
        </figure>

        <div className="col-span-full md:col-span-8 md:col-start-6">
          <p className="heading-4 text-paper max-w-[34ch] leading-snug font-medium text-balance">
            {t.lead[0]}
            <em className="font-display">{t.lead[1]}</em>
            {t.lead[2]}
          </p>

          {/* Stats */}
          <dl className="border-night-line mt-10 grid grid-cols-3 border-y">
            {stats.map((s, i) => (
              <div
                key={s.label}
                className={`py-6 ${i > 0 ? 'border-night-line border-s ps-5 md:ps-8' : 'pe-5'}`}
              >
                <dd
                  className="about-stat-value font-display text-paper text-4xl leading-none font-semibold md:text-6xl"
                  data-from={s.from}
                  data-to={s.value}
                >
                  {s.value}
                </dd>
                <dt className="text-night-muted mt-2 font-mono text-xs uppercase md:text-sm">{s.label}</dt>
              </div>
            ))}
          </dl>

          {/* Story + stack */}
          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <div>
              <h3 className="text-night-muted font-mono text-sm uppercase">( {t.label} )</h3>
              <p className="heading-6 mt-4 leading-relaxed text-balance">
                {t.bio[0]}
              </p>
              <p className="heading-6 mt-4 leading-relaxed text-balance">
                {t.bio[1]}{' '}
                <a
                  href={site.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-glow decoration-teal-glow font-semibold underline underline-offset-4"
                >
                  {t.channel} ↗
                </a>
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                {site.cvUrl && <Button label={t.cv} url={site.cvUrl} variant="red" />}
              </div>
            </div>

            <div id="about-stack">
              <h3 className="text-night-muted font-mono text-sm uppercase">( {t.stack} )</h3>
              <div className="mt-4 space-y-5">
                {stack.map((g) => (
                  <div key={g.group}>
                    <p className="text-ink-muted text-xs font-bold tracking-wider uppercase">{g.group}</p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {g.items.map((item) => (
                        <li
                          key={item}
                          className="about-chip border-night-line hover:border-paper hover:bg-paper hover:text-ink rounded-full border px-3 py-1 text-sm transition-colors"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

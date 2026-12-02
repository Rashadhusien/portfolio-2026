'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useDict } from '@/lib/i18n-client';

export function Experience() {
  const sectionRef = useRef<HTMLElement>(null);
  const { experience, learning, ui } = useDict();
  const t = ui.experience;

  useGSAP(
    () => {
      // Timeline line draws itself while the list scrolls past.
      gsap.fromTo(
        '.xp-line',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.xp-list', start: 'top 70%', end: 'bottom 60%', scrub: 0.6 },
        },
      );

      gsap.utils.toArray<HTMLElement>('.xp-item').forEach((item) => {
        gsap.from(item, {
          y: 48,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: item, start: 'top 85%', once: true },
        });
        gsap.from(item.querySelectorAll('.xp-point'), {
          x: -16,
          opacity: 0,
          duration: 0.5,
          ease: 'power2.out',
          stagger: 0.08,
          delay: 0.25,
          scrollTrigger: { trigger: item, start: 'top 85%', once: true },
        });
      });

      gsap.from('.learn-card', {
        y: 32,
        opacity: 0,
        duration: 0.6,
        ease: 'power2.out',
        stagger: 0.1,
        scrollTrigger: { trigger: '.learn-grid', start: 'top 85%', once: true },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} id="experience" className="common-padding! relative py-[8%]!">
      <div className="border-line grid grid-cols-12 gap-y-6 border-b pb-10">
        <h2 className="heading-1 max-sm:heading-2 col-span-full leading-[0.95] font-semibold lg:col-span-8">
          {t.title}
        </h2>
        <div className="col-span-full flex items-end gap-10 lg:col-span-4 lg:justify-end">
          <p className="heading-6 text-ink-muted text-nowrap uppercase">( {t.label} )</p>
        </div>
      </div>

      <ol className="xp-list relative mt-10 space-y-6 md:ps-14">
        {/* timeline rail */}
        <span aria-hidden="true" className="bg-line absolute top-2 bottom-2 start-[11px] hidden w-0.5 md:block" />
        <span
          aria-hidden="true"
          className="xp-line bg-ink absolute top-2 bottom-2 start-[11px] hidden w-0.5 origin-top md:block"
        />

        {experience.map((job) => (
          <li key={`${job.company}-${job.period}`} className="xp-item relative">
            {/* timeline cell */}
            <span
              aria-hidden="true"
              className={`absolute top-8 -start-14 hidden size-6 rounded-[var(--radius-cell)] border-2 md:block ${
                job.current ? 'bg-red border-red rh-cursor-blink' : 'bg-paper border-ink'
              }`}
            />

            <div
              className={`group grid grid-cols-12 gap-y-4 rounded-[var(--radius-card)] p-6 transition-colors duration-500 md:gap-x-10 md:p-8 ${
                job.current
                  ? 'bg-ink text-paper shadow-[var(--shadow-card)]'
                  : 'hover:bg-paper-raised border-line border'
              }`}
            >
              <div className="col-span-full md:col-span-3">
                {job.current && (
                  <span className="bg-red text-on-red mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-xs uppercase">
                    <span className="rh-cursor-blink inline-block size-2 rounded-[var(--radius-cell)] bg-white" />
                    {t.now} · {job.type.split('·')[0].trim()}
                  </span>
                )}
                <p
                  className={`font-mono text-sm uppercase ${job.current ? 'text-night-muted' : 'text-ink-muted'}`}
                >
                  {job.period}
                  <span className="block normal-case">{job.type}</span>
                </p>
              </div>

              <div className="col-span-full md:col-span-4">
                <h3 className="heading-3 leading-tight font-semibold">{job.role}</h3>
                <p className="heading-6 mt-1 flex items-center gap-2 font-medium">
                  <span
                    aria-hidden="true"
                    className="bg-red inline-block size-2.5 rounded-[var(--radius-cell)] transition-transform group-hover:scale-150"
                  />
                  {job.company}
                </p>
              </div>

              <ul
                className={`col-span-full space-y-2 text-base leading-relaxed md:col-span-5 ${
                  job.current ? 'text-tone-300' : 'text-ink-muted'
                }`}
              >
                {job.points.map((point) => (
                  <li key={point} className="xp-point flex gap-3">
                    <span aria-hidden="true" className="text-red inline-block font-mono rtl:-scale-x-100">
                      →
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-20 grid grid-cols-12 gap-y-8 md:gap-x-10">
        <div className="col-span-full md:col-span-3">
          <h3 className="heading-6 text-teal-ink uppercase">( {t.learningTitle} )</h3>
          <p className="mt-3 text-base leading-relaxed">
            {t.learningText}
          </p>
        </div>
        <ul className="learn-grid col-span-full grid gap-3 sm:grid-cols-2 md:col-span-9">
          {learning.map((item, i) => (
            <li
              key={item.title}
              className={`learn-card group flex flex-col justify-between gap-6 rounded-[var(--radius-card)] border p-6 transition-[translate] duration-300 hover:-translate-y-1 ${
                i === 0 ? 'bg-teal border-teal text-white' : 'bg-paper-raised border-line'
              }`}
            >
              <div>
                <p className={`font-mono text-xs uppercase ${i === 0 ? 'text-white/75' : 'text-teal-ink'}`}>
                  {item.year}
                </p>
                <p className="heading-5 font-display mt-2 leading-tight font-semibold">{item.title}</p>
                <p className="mt-1 font-medium">{item.place}</p>
              </div>
              <p className={`text-sm ${i === 0 ? 'text-white/80' : 'text-ink-muted'}`}>{item.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

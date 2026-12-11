import type { CSSProperties } from 'react';
import { getDict, type Locale } from '@/lib/dict';
import { getLivePortfolio } from '@/lib/portfolio/live';

/**
 * Server Component. Motion is CSS only: cards and points rise in as they scroll into view
 * ([data-reveal]), and the timeline rail draws itself with a scroll-driven animation (.xp-line).
 */
export async function Experience({ locale }: { locale: Locale }) {
  const { ui } = getDict(locale);
  const { experience, learning } = await getLivePortfolio(locale);
  const t = ui.experience;

  return (
    <section id="experience" className="common-padding! relative py-[8%]!">
      <div className="border-line grid grid-cols-12 gap-y-6 border-b pb-10">
        <h2 className="heading-2 sm:heading-1 col-span-full leading-[0.95] font-semibold lg:col-span-8">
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

        {experience.map((job, n) => (
          <li key={`${job.company}-${job.period}`} data-reveal className="xp-item relative">
            {/* timeline cell */}
            <span
              aria-hidden="true"
              className={`xp-cell absolute top-8 -start-14 hidden size-6 rounded-[var(--radius-cell)] border-2 md:block ${
                job.current ? 'bg-red border-red rh-cursor-blink' : 'bg-paper border-ink'
              }`}
            />

            <div
              className={`group grid grid-cols-12 gap-y-4 rounded-[var(--radius-card)] p-6 transition-colors duration-500 md:gap-x-10 md:p-8 ${
                job.current
                  ? 'bg-ink text-paper shadow-[var(--shadow-card)]'
                  : '[@media(hover:hover)]:hover:bg-paper-raised border-line border'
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
                    className="bg-red inline-block size-2.5 rounded-[var(--radius-cell)] transition-transform [@media(hover:hover)]:group-hover:scale-150"
                  />
                  {job.company}
                </p>
              </div>

              {/* Phones: past jobs show their title only and open with a tap (no JS: a checkbox). */}
              {!job.current && (
                <>
                  <input type="checkbox" id={`xp-more-${n}`} className="peer sr-only" />
                  <label
                    htmlFor={`xp-more-${n}`}
                    className="text-ink-muted peer-focus-visible:outline-ink col-span-full flex min-h-11 cursor-pointer items-center justify-between border-t border-current/15 pt-3 font-mono text-xs uppercase peer-focus-visible:outline-2 peer-checked:[&>span]:rotate-45 md:hidden"
                  >
                    {t.details}
                    <span aria-hidden="true" className="text-red text-xl leading-none transition-transform">
                      +
                    </span>
                  </label>
                </>
              )}
              <ul
                className={`col-span-full space-y-2 text-base leading-relaxed md:col-span-5 md:block ${
                  job.current ? 'text-tone-300' : 'text-ink-muted hidden peer-checked:block'
                }`}
              >
                {job.points.map((point, i) => (
                  <li
                    key={point}
                    data-reveal="x"
                    className="xp-point flex gap-3 [--delay:250ms] [--stagger:80ms]"
                    style={{ '--i': i } as CSSProperties}
                  >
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

      <div className="mt-14 grid grid-cols-12 md:mt-20 gap-y-8 md:gap-x-10">
        <div className="col-span-full md:col-span-3">
          <h3 className="heading-6 text-teal-ink uppercase">( {t.learningTitle} )</h3>
          <p className="mt-3 text-base leading-relaxed">
            {t.learningText}
          </p>
        </div>
        <ul className="learn-grid swipe-row col-span-full [--stagger:0ms] md:col-span-9 md:mx-0 md:grid md:grid-cols-2 md:gap-3 md:overflow-visible md:p-0 md:[--stagger:100ms]">
          {learning.map((item, i) => (
            <li
              key={item.title}
              data-reveal
              style={{ '--i': i % 2 } as CSSProperties}
              className={`learn-card group flex w-[78%] shrink-0 snap-start flex-col justify-between gap-6 rounded-[var(--radius-card)] border p-6 transition-[translate] duration-300 md:w-auto [@media(hover:hover)]:hover:-translate-y-1 ${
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

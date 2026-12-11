import type { CSSProperties } from 'react';
import { ServicesCard } from '@/components/ServicesCard';
import { SplitText } from '@/components/SplitText';
import { getDict, type Locale } from '@/lib/dict';
import { getLivePortfolio } from '@/lib/portfolio/live';

// A little tilt as each card rises in (CSS reveal, see globals.css).
const TILT = ['-3deg', '2deg', '-2deg'];

/** Server Component: the motion is CSS scroll reveals, so no JS ships for this section. */
export async function Services({ locale }: { locale: Locale }) {
  const { ui } = getDict(locale);
  const { services } = await getLivePortfolio(locale);
  const t = ui.services;

  return (
    <section id="services" className="common-padding! relative pt-[8%]! pb-[6%]!">
      <div className="border-line grid grid-cols-12 gap-y-6 border-b pb-10">
        <h2 className="sr-only">{t.srTitle}</h2>
        <SplitText
          id="what-i-do"
          ariaHidden
          reveal
          text={t.title}
          isFancyFont
          className="heading-1 col-span-full leading-[0.95] font-semibold lg:col-span-7"
        />
        <div
          id="services-text"
          data-reveal="fade"
          className="col-span-full flex flex-col justify-end gap-3 lg:col-span-5"
        >
          <p className="heading-6 text-ink-muted uppercase">( {t.label} )</p>
          <p className="heading-5 leading-snug text-balance">{t.intro}</p>
        </div>
      </div>

      {/* Phones: cards are stacked, so each one rises as it arrives (no stagger). Desktop: a row, staggered. */}
      <div className="services-grid mt-12 grid gap-5 [--stagger:0ms] lg:grid-cols-3 lg:[--stagger:120ms]">
        {services.map((card, index) => (
          <div
            key={card.title}
            data-reveal
            className="grid"
            style={{ '--i': index, '--reveal-rotate': TILT[index % TILT.length] } as CSSProperties}
          >
            <ServicesCard
              number={index + 1}
              title={card.title}
              body={card.body}
              headings={card.headings}
              shape={card.shape}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

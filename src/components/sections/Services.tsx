'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ServicesCard } from '@/components/ServicesCard';
import { SplitText } from '@/components/SplitText';
import { animateSplitText } from '@/lib/animations';
import { useDict } from '@/lib/i18n-client';

export function Services() {
  const { services, ui } = useDict();
  const t = ui.services;
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      animateSplitText('#what-i-do .letters', '#services-text', 0.7, 0.01, 0);
      gsap.from('.service-card', {
        y: 80,
        rotate: (i) => [-3, 2, -2][i % 3],
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: { trigger: '.services-grid', start: 'top 80%', once: true },
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="services" className="common-padding! relative pt-[8%]! pb-[6%]!">
      <div className="border-line grid grid-cols-12 gap-y-6 border-b pb-10">
        <h2 className="sr-only">{t.srTitle}</h2>
        <SplitText
          id="what-i-do"
          ariaHidden
          text={t.title}
          isFancyFont
          className="heading-1 col-span-full leading-[0.95] font-semibold lg:col-span-7"
        />
        <div
          id="services-text"
          className="col-span-full flex flex-col justify-end gap-3 opacity-0 lg:col-span-5"
        >
          <p className="heading-6 text-ink-muted uppercase">( {t.label} )</p>
          <p className="heading-5 leading-snug text-balance">
            {t.intro}
          </p>
        </div>
      </div>

      <div className="services-grid mt-12 grid gap-5 lg:grid-cols-3">
        {services.map((card, index) => (
          <ServicesCard
            key={card.title}
            number={index + 1}
            title={card.title}
            body={card.body}
            headings={card.headings}
            shape={card.shape}
          />
        ))}
      </div>
    </section>
  );
}

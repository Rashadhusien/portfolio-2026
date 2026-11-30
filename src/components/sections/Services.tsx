'use client';

import { useGSAP } from '@gsap/react';
import { ServicesCard } from '@/components/ServicesCard';
import { SplitText } from '@/components/SplitText';
import { animateSplitText } from '@/lib/animations';
import { services } from '@/lib/data';


function getStyle(index: number) {
  if (index === 0) return 'top-[calc(20vh_+_0em)] mb-[17.25em]';
  if (index === 1) return 'top-[calc(20vh_+_5.75em)] mb-[11.5em]';
  if (index === 2) return 'top-[calc(20vh_+_11.5em)] mb-[5.75em]';
  return '';
}

export function Services() {
  useGSAP(() => {
    animateSplitText('#what-i-do .letters', '#services-text', 0.7, 0.01, 0);
  });

  return (
    <section id="services" className="padding-x! mb-20">
      <div className="flex w-full flex-col">
        <h2 className="sr-only">What I do — Services</h2>
        <SplitText
          id="what-i-do"
          ariaHidden
          text="What I do /"
          isFancyFont
          className="heading-1 font-extrabold uppercase"
        />

        <div
          id="services-text"
          className="grid-gap text-flax-smoke-300 mt-[5%] grid grid-cols-12 justify-end opacity-0 lg:grid"
        >
          <p className="heading-6 text-flax-smoke-300/85 col-span-4 text-center text-nowrap md:col-start-4">
            ( SERVICES )
          </p>
          <p className="heading-4 font-fancy! col-span-8 w-full text-balance sm:font-semibold md:col-span-5">
            User-friendly interfaces don&apos;t happen by chance — they are built
            with intention. I code intuitive, responsive solutions that make your
            users&apos; journey effortless.
          </p>
        </div>
      </div>

      <div className="relative mt-12 w-full lg:mt-[10%]">
        <div className="mt-12 flex flex-col justify-between gap-y-16">
          {services.map((card, index) => (
            <ServicesCard
              key={card.title}
              number={index + 1}
              title={card.title}
              body={card.body}
              headings={card.headings}
              shape={card.shape}
              className={`border-flax-smoke-500/50 sticky border-t bg-[#0B0B0A] ${getStyle(index)}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

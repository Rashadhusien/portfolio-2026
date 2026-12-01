'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useDict } from '@/lib/i18n-client';

// Base items per row, and how many extra copies are rendered for a seamless loop.
const BASE_ITEMS = 2;
const COPIES = 5;

// A single red Life-grid cell as the separator (the brand's "cursor" cell).
const starSvg = (
  <span
    className="bg-paper ms-10 me-10 inline-block aspect-square rounded-[var(--radius-cell)]"
    style={{ width: '0.55em' }}
  />
);


function MarqueeItem({ starClass, index, words }: { starClass: string; index: number; words: string[] }) {
  return (
    <div className="font-display flex shrink-0 items-center text-3xl font-semibold whitespace-nowrap md:text-5xl lg:text-6xl">
      {words[index % words.length]}
      <div className={starClass}>{starSvg}</div>
    </div>
  );
}

export function Marquee() {
  const { ui } = useDict();
  useGSAP(() => {
    const container = document.querySelector('#marquee-1') as HTMLElement | null;
    const first = container?.firstElementChild as HTMLElement | null;
    if (!container || !first) return;

    // Move exactly one period (the first BASE_ITEMS items), then loop seamlessly.
    // In RTL the row runs right-to-left, so the offset is negative and the loop simply runs the other way.
    const period = (container.children[BASE_ITEMS] as HTMLElement).offsetLeft - first.offsetLeft;
    gsap.fromTo(container, { x: 0 }, { x: -period, duration: 18, ease: 'none', repeat: -1 });
  });

  return (
    <section
      id="marquee-section"
      aria-hidden="true"
      className="bg-red text-on-red relative w-full overflow-hidden py-5 leading-none md:py-7"
    >
      <div id="marquee-1" className="flex w-max whitespace-nowrap will-change-transform">
        {Array.from({ length: BASE_ITEMS * COPIES }, (_, i) => (
          <MarqueeItem key={i} index={i} words={ui.marquee} starClass="flex items-center" />
        ))}
      </div>
    </section>
  );
}

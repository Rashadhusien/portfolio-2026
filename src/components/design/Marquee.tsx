'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Base items per row, and how many extra copies are rendered for a seamless loop.
const BASE_ITEMS = 2;
const COPIES = 3;

// A single red Life-grid cell as the separator (the brand's "cursor" cell).
const starSvg = (
  <span
    className="bg-paper ms-10 me-10 inline-block aspect-square rounded-[var(--radius-cell)]"
    style={{ width: 'calc(var(--heading-display) * 0.45)' }}
  />
);

const WORDS = ['Front-End Developer', 'Code × Biology'];

function MarqueeItem({ starClass, index }: { starClass: string; index: number }) {
  return (
    <div className="sm:heading-1 font-display flex w-full items-center text-3xl font-semibold text-nowrap whitespace-nowrap max-sm:mx-6">
      {WORDS[index % WORDS.length]}
      <div className={starClass}>{starSvg}</div>
    </div>
  );
}

export function Marquee() {
  useGSAP(() => {
    const createMarquee = (
      selector: string,
      direction: number,
      duration: number,
    ): void => {
      const container = document.querySelector(selector) as HTMLElement | null;
      const first = container?.firstElementChild as HTMLElement | null;
      if (!container || !first) return;

      // Distance between the first item and the start of the last copy (one seamless period × copies).
      const lastCopyStart = container.children[BASE_ITEMS * (COPIES - 1)] as HTMLElement;
      const totalWidth = lastCopyStart.offsetLeft - first.offsetLeft;
      const startPosition = direction === 1 ? 0 : totalWidth;

      gsap.set(container, { x: -startPosition });

      gsap.to(container, {
        x: direction === 1 ? -totalWidth : 0,
        duration: duration,
        ease: 'none',
        repeat: -1,
      });
    };

    createMarquee('#marquee-1', 1, 50);
    createMarquee('#marquee-2', -1, 50);

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#marquee-section',
        start: 'top center',
        end: '110% center',
        scrub: 0.1,
      },
    });
    tl.fromTo('#marquee-1', { yPercent: 0 }, { yPercent: -100 });
    tl.fromTo('#marquee-2', { yPercent: 0 }, { yPercent: -100 }, '<');
  });

  return (
    <section
      id="marquee-section"
      aria-hidden="true"
      className="bg-red text-on-red relative h-fit w-full overflow-clip py-6 leading-none will-change-auto md:py-8"
    >
      <div
        id="marquee-1"
        className="flex h-fit translate-y-0 whitespace-nowrap will-change-transform"
      >
        {Array.from({ length: BASE_ITEMS * COPIES }, (_, i) => (
          <MarqueeItem key={i} index={i} starClass="w-fit scale-50 sm:scale-75" />
        ))}
      </div>
      <div
        id="marquee-2"
        className="absolute bottom-0 z-50 flex h-fit translate-y-full whitespace-nowrap will-change-transform"
      >
        {Array.from({ length: BASE_ITEMS * COPIES }, (_, i) => (
          <MarqueeItem key={i} index={i + 1} starClass="mx-2 inline-block scale-50 sm:scale-75" />
        ))}
      </div>
    </section>
  );
}

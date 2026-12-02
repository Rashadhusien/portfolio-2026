'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import {
  animateLoadingPath,
  animateLoadingText,
  animateLoadingTextContainer,
} from '@/lib/animations';
import gsap from 'gsap';
import { LifeGrid } from './LifeGrid';
import { RHMark } from './RHMark';
import { useDict } from '@/lib/i18n-client';

export function LoadingScreen() {
  const pathRef = useRef<SVGPathElement>(null);
  const { site, ui } = useDict();

  // Drawn in a fixed 100×115 viewBox so the screen renders in the first HTML
  // (no measuring the window first → no pop-in / layout shift).
  const initialPath = 'M0 0 H100 V100 Q50 115 0 100 Z';
  const targetPath = 'M0 0 H100 V100 Q50 100 0 100 Z';

  useGSAP(() => {
    // useGSAP reverts everything on cleanup, so a second run (React StrictMode) starts clean.
    if (!pathRef.current) return;

    animateLoadingTextContainer();
    // The R mark assembles cell by cell, like cells coming alive.
    gsap.from('.loading-cell', {
      opacity: 0,
      scale: 0,
      transformOrigin: 'center',
      duration: 0.35,
      ease: 'back.out(2)',
      stagger: { each: 0.04, from: 'random' },
    });
    animateLoadingText('span.loading-text');
    animateLoadingPath(pathRef.current, targetPath);
  }, []);


  return (
    <div
      id="loading-screen"
      aria-hidden="true"
      className="flex-center fixed start-0 top-0 z-99999 h-svh w-full cursor-wait will-change-transform"
    >
      <div className="relative size-full flex-col">
        <svg
          viewBox="0 0 100 115"
          preserveAspectRatio="none"
          className="fill-night absolute top-0 left-0 z-0 h-[115%] w-full"
        >
          <path ref={pathRef} className="w-full" d={initialPath} />
        </svg>
        {/* Cells live around the edges only: the name and mark in the middle stay still.
            Desktop only: on phones the intro stays light so the page is ready sooner. */}
        <LifeGrid
          theme="ink"
          liveOpacity={0.35}
          fps={5}
          className="absolute inset-0 z-[1] hidden size-full md:block [mask-image:radial-gradient(ellipse_at_center,transparent_38%,black_78%)]"
        />
        <div
          id="text"
          style={{ transform: 'translateZ(0px)' }}
          className="text-tone-50 z-1 font-display flex size-full flex-col items-center justify-center text-center text-4xl font-semibold opacity-0 md:text-6xl"
        >
          <RHMark variant="paper" blink cellClassName="loading-cell" className="mb-8 size-20 md:size-28" />
          {/* Fixed line boxes: when the web font swaps in, nothing above or below moves. */}
          <p className="h-[1.3em] overflow-clip leading-[1.3]">
            <span className="loading-text inline-block translate-y-full will-change-auto">
              {site.name}
            </span>
          </p>
          <p className="h-[1.6em] overflow-clip font-mono text-base leading-[1.6] md:text-lg">
            <span className="loading-text text-night-muted inline-block translate-y-full font-normal will-change-auto">
              {ui.loading} · {new Date().getFullYear()}
            </span>
          </p>
          <p className="heading-6 overflow-clip font-normal">
            <span className="loading-text absolute bottom-10 left-5 inline-block font-mono sm:left-14">
              v3.0
            </span>
            <span className="loading-text absolute right-5 bottom-10 inline-block animate-pulse font-mono sm:right-14">
              Loading...
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

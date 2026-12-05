'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { animateLoadingScreen } from '@/lib/animations';
import { LifeGrid } from './LifeGrid';
import { RHMark } from './RHMark';
import { useDict } from '@/lib/i18n-client';

// Drawn in a fixed 100×115 viewBox so the plate renders in the first HTML (no measuring, no layout shift).
// Its bottom edge bulges down, and flattens as the plate lifts away.
const CURVED = 'M0 0 H100 V100 Q50 115 0 100 Z';
const FLAT = 'M0 0 H100 V100 Q50 100 0 100 Z';

/**
 * First-load intro: a dark plate with Life cells moving around (desktop), the R mark assembling
 * cell by cell, the name rising, and a thin red line counting to 100. Then the plate lifts with a
 * curved edge. The cells stay off the name and the footer line (LifeGrid keepClear: a sharp
 * edge on the grid, no soft fade). Phones skip the cells so the page is ready sooner.
 */
export function LoadingScreen() {
  const { site, ui } = useDict();
  const pathRef = useRef<SVGPathElement>(null);

  // useGSAP reverts everything on cleanup, so a second run (React StrictMode) starts clean.
  useGSAP(() => {
    if (pathRef.current) animateLoadingScreen(pathRef.current, FLAT);
  }, []);

  return (
    <div
      id="loading-screen"
      aria-hidden="true"
      className="text-tone-50 fixed start-0 top-0 z-99999 flex h-svh w-full cursor-wait flex-col items-center justify-center will-change-transform"
    >
      <svg viewBox="0 0 100 115" preserveAspectRatio="none" className="fill-night absolute top-0 left-0 h-[115%] w-full">
        <path ref={pathRef} d={CURVED} />
      </svg>
      <LifeGrid
        theme="ink"
        liveOpacity={0.45}
        fps={6}
        keepClear="#loading-content, .loading-foot > span"
        className="absolute inset-0 hidden size-full md:block"
      />
      <div id="loading-content" className="font-display relative flex flex-col items-center text-center text-4xl font-semibold md:text-6xl">
        <RHMark variant="paper" blink cellClassName="loading-cell" className="mb-8 size-20 md:size-28" />
        {/* Fixed line boxes: when the web font swaps in, nothing above or below moves. */}
        <p className="h-[1.3em] overflow-clip leading-[1.3]">
          <span className="loading-text inline-block translate-y-full">{site.name}</span>
        </p>
        <p className="h-[1.6em] overflow-clip font-mono text-base leading-[1.6] md:text-lg">
          <span className="loading-text text-night-muted inline-block translate-y-full font-normal">
            {ui.loading} · {new Date().getFullYear()}
          </span>
        </p>
      </div>

      <div className="loading-foot text-night-muted absolute inset-x-5 bottom-[calc(2rem+env(safe-area-inset-bottom))] flex items-end justify-between font-mono text-sm sm:inset-x-14">
        <span>v3.0</span>
        <span dir="ltr" className="text-tone-50 tabular-nums">
          <span className="loading-count">000</span>
          <span className="text-night-muted"> / 100</span>
        </span>
      </div>

      {/* Progress: a hairline along the bottom edge, filling in the reading direction. */}
      <span className="loading-bar bg-red absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 rtl:origin-right" />
    </div>
  );
}

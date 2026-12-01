'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import {
  animateLoadingPath,
  animateLoadingText,
  animateLoadingTextContainer,
} from '@/lib/animations';
import { useWindowSize } from '@/hooks/useWindowSize';
import gsap from 'gsap';
import { LifeGrid } from './LifeGrid';
import { RHMark } from './RHMark';
import { useDict } from '@/lib/i18n-client';

export function LoadingScreen() {
  const pathRef = useRef<SVGPathElement>(null);
  const { site, ui } = useDict();
  const animatedRef = useRef(false);
  const { width, height } = useWindowSize();

  const getCurveHeight = () => {
    let multiplier = 0.3;
    if (width < 600) multiplier = 0.15;
    else if (width < 900) multiplier = 0.2;
    return height + height * multiplier;
  };

  const initialPath =
    width > 0 && height > 0
      ? `M0 0 L${width} 0 L${width} ${height} Q${width / 2} ${getCurveHeight()} 0 ${height}  L0 0`
      : '';
  const targetPath =
    width > 0 && height > 0
      ? `M0 0 L${width} 0 L${width} ${height} Q${width / 2} ${height} 0 ${height}  L0 0`
      : '';

  useGSAP(() => {
    if (!pathRef.current || width === 0 || height === 0 || animatedRef.current) return;
    animatedRef.current = true;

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
  }, [width, height, targetPath]);

  if (width === 0 || height === 0) return null;

  return (
    <div
      id="loading-screen"
      aria-hidden="true"
      className="flex-center fixed bottom-0 z-99999 size-full cursor-wait"
    >
      <div className="size-full flex-col">
        <svg
          width={width}
          height={height * 2}
          className="fill-night absolute top-0 z-0 h-[calc(100%_+_300px)]"
        >
          <path ref={pathRef} className="w-full" d={initialPath} />
        </svg>
        <LifeGrid theme="ink" liveOpacity={0.35} className="absolute inset-0 z-[1] size-full" />
        <div
          id="text"
          style={{ transform: 'translateZ(0px)' }}
          className="text-paper z-1 font-display flex size-full flex-col items-center justify-center text-center text-4xl font-semibold opacity-0 md:text-6xl"
        >
          <RHMark variant="paper" blink cellClassName="loading-cell" className="mb-8 size-20 md:size-28" />
          <p className="overflow-clip">
            <span className="loading-text inline-block translate-y-full will-change-auto">
              {site.name}
            </span>
          </p>
          <p className="overflow-clip font-mono text-base md:text-lg">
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

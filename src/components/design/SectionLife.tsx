'use client';

import { useEffect, useRef, useState } from 'react';
import { lessMotion, MEDIA, useLessMotion } from '@/lib/media';

// Wide screens with a mouse only: phones never download the engine.
const QUERY = `(min-width: 64rem) and ${MEDIA.hover}`;

/**
 * Home page, desktop: a Life grid on the end side that gathers into each section's icon
 * (src/lib/section-life.ts). Off for reduced motion and the site's "less motion" switch.
 */
export function SectionLife() {
  const ref = useRef<HTMLCanvasElement>(null);
  const less = useLessMotion();
  const [on, setOn] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(QUERY);
    const update = () => setOn(media.matches && !lessMotion());
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [less]);

  useEffect(() => {
    const canvas = ref.current;
    if (!on || !canvas) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    // Wait until the page is idle, then load the engine.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    idle(() => {
      void import('@/lib/section-life').then(({ startSectionLife }) => {
        if (!cancelled) stop = startSectionLife(canvas);
      });
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [on]);

  if (!on) return null;
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="section-life bg-paper/85 border-line pointer-events-none fixed start-7 bottom-7 z-20 size-[170px] rounded-lg border p-3 backdrop-blur-sm"
    />
  );
}

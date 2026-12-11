'use client';

import { useEffect, useRef } from 'react';
import { getLenis } from '@/lib/lenis-store';
import { lessMotion, matches, MEDIA } from '@/lib/media';

/**
 * A canvas over the About photo that turns it into Life-grid cells as it scrolls away.
 * This part is tiny: GSAP's ScrollTrigger and the drawing code load only when About is near,
 * and nothing loads at all with less motion (the photo just stays).
 * The <img> before it stays the real photo for the LCP, search and screen readers.
 */
export function PhotoCells() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const img = canvas?.previousElementSibling;
    if (!canvas || !(img instanceof HTMLImageElement) || lessMotion()) return;
    let cancelled = false;
    let stop = () => {};

    const start = async () => {
      const [{ default: gsap }, { ScrollTrigger }, { startPhotoCells }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('@/lib/animations/photo-cells'),
      ]);
      if (!img.complete || !img.naturalWidth) await new Promise((r) => img.addEventListener('load', r, { once: true }));
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const end = startPhotoCells({ canvas, img, gsap, desktop: matches(MEDIA.desktop), mouse: matches(MEDIA.hover) });
      // Lenis moves the page: tell ScrollTrigger on every Lenis frame.
      const sync = () => ScrollTrigger.update();
      const lenis = getLenis();
      lenis?.on('scroll', sync);
      stop = () => {
        end();
        lenis?.off('scroll', sync);
      };
    };

    // Start a screen before About comes into view.
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        void start();
      },
      { rootMargin: '100% 0px' },
    );
    io.observe(canvas);

    return () => {
      cancelled = true;
      io.disconnect();
      stop();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}

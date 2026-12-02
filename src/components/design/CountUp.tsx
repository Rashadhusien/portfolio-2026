'use client';

import { useEffect, useRef } from 'react';
import { MEDIA, matches } from '@/lib/media';

/**
 * A number that counts up from `from` to `to` the first time it scrolls into view.
 * The server HTML already holds the final number (for crawlers, no-JS and less motion).
 */
export function CountUp({ from, to, className }: { from: number; to: number; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matches(MEDIA.reducedMotion) || document.documentElement.classList.contains('less-motion')) return;
    el.textContent = String(from);
    let frame = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const duration = 1400;
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
          el.textContent = String(Math.round(from + (to - from) * eased));
          if (p < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { rootMargin: '0px 0px -15% 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [from, to]);

  return (
    <dd ref={ref} className={className}>
      {to}
    </dd>
  );
}

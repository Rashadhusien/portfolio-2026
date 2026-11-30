'use client';

import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import Lenis from 'lenis';
import { clearLenis, getLenis, setLenis, subscribeLenis } from '@/lib/lenis-store';

export function useLenis() {
  const lenis = useSyncExternalStore(subscribeLenis, getLenis, () => null);
  return { lenis };
}

export function LenisProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const instance = new Lenis({
      duration: reduceMotion ? 0 : 0.8,
      smoothWheel: !reduceMotion,
    });
    // Scroll stays locked until the loading screen finishes (see animateLoadingPath).
    document.body.classList.add('stop-scrolling');
    instance.stop();
    setLenis(instance);

    let rafId = 0;
    const raf = (time: number) => {
      instance.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      instance.destroy();
      clearLenis();
    };
  }, []);

  return <>{children}</>;
}

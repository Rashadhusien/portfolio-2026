'use client';

import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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

    // One animation loop for everything: Lenis runs on GSAP's ticker (instead of
    // its own requestAnimationFrame loop) and keeps ScrollTrigger in sync.
    gsap.registerPlugin(ScrollTrigger);
    instance.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      clearLenis();
    };
  }, []);

  return <>{children}</>;
}

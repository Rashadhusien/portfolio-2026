'use client';

import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { clearLenis, getLenis, setLenis, subscribeLenis } from '@/lib/lenis-store';
import { lessMotion } from '@/lib/media';

export function useLenis() {
  const lenis = useSyncExternalStore(subscribeLenis, getLenis, () => null);
  return { lenis };
}

export function LenisProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const reduceMotion = lessMotion();

    const instance = new Lenis({
      duration: reduceMotion ? 0 : 0.8,
      smoothWheel: !reduceMotion,
    });
    // The visitor can turn animations down from the command palette: no smooth scrolling then.
    const onMotion = () => {
      const less = lessMotion();
      instance.options.smoothWheel = !less;
      instance.options.duration = less ? 0 : 0.8;
    };
    window.addEventListener('motionchange', onMotion);
    // Scroll stays locked until the loading screen finishes (see animateLoadingScreen).
    document.body.classList.add('stop-scrolling');
    instance.stop();
    setLenis(instance);

    // One animation loop for everything: Lenis runs on GSAP's ticker (instead of
    // its own requestAnimationFrame loop). Lenis moves the real scroll position, so
    // CSS scroll-driven animations and IntersectionObservers follow it as is.
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener('motionchange', onMotion);
      gsap.ticker.remove(tick);
      instance.destroy();
      clearLenis();
    };
  }, []);

  return <>{children}</>;
}

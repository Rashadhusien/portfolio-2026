'use client';

import { useEffect, useSyncExternalStore, type RefObject } from 'react';

/**
 * Screen and input queries, written mobile first: phones are the default,
 * these say when the larger or mouse-driven version applies. Same breakpoint as Tailwind's `md:`.
 */
export const MEDIA = {
  /** Tablet and up (Tailwind `md:`). */
  desktop: '(min-width: 48rem)',
  /** A real mouse or trackpad: hover effects, magnetic buttons, custom cursor. */
  hover: '(hover: hover) and (pointer: fine)',
  reducedMotion: '(prefers-reduced-motion: reduce)',
} as const;

/** One-off check (in effects, event handlers, animations). False on the server. */
export function matches(query: string): boolean {
  return typeof window !== 'undefined' && window.matchMedia(query).matches;
}

/** Live value in a component; false during SSR, so the phone version renders first. */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** The visitor asked to save data (Android "Data saver", Chrome Lite): no autoplaying video. */
export function saveData(): boolean {
  if (typeof navigator === 'undefined') return false;
  return Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
}

/**
 * Plays a muted background video only while it is on screen, and never with
 * Data saver or reduced motion (the poster / first frame stays).
 */
export function useVisibleAutoplay(ref: RefObject<HTMLVideoElement | null>, enabled = true) {
  useEffect(() => {
    const video = ref.current;
    if (!enabled || !video || saveData() || matches(MEDIA.reducedMotion)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.preload = 'auto';
          video.play().catch(() => {});
        } else video.pause();
      },
      { threshold: 0.25 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [ref, enabled]);
}

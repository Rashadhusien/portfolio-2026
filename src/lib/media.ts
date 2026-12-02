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

/**
 * Less motion: the OS asks for it, or the visitor turned animations down on this site
 * (command palette; saved, and applied before paint as html.less-motion).
 */
export function lessMotion(): boolean {
  return matches(MEDIA.reducedMotion) || (typeof document !== 'undefined' && document.documentElement.classList.contains('less-motion'));
}

/** Turns animations down (or back on) for this visitor, now and on later visits. */
export function setLessMotion(on: boolean) {
  const root = document.documentElement;
  root.classList.toggle('less-motion', on);
  // Scroll reveals stop hiding content; anything still waiting just shows.
  root.classList.toggle('reveal-on', !on);
  if (on) document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-revealed'));
  try {
    if (on) localStorage.setItem('motion', 'less');
    else localStorage.removeItem('motion');
  } catch {}
  window.dispatchEvent(new Event('motionchange'));
}

/** Live "less motion" value in a component; false during SSR. */
export function useLessMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(MEDIA.reducedMotion);
      list.addEventListener('change', onChange);
      window.addEventListener('motionchange', onChange);
      return () => {
        list.removeEventListener('change', onChange);
        window.removeEventListener('motionchange', onChange);
      };
    },
    lessMotion,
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
    if (!enabled || !video || saveData() || lessMotion()) return;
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

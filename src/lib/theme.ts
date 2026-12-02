'use client';

import { useSyncExternalStore } from 'react';
import { lessMotion } from '@/lib/media';

export type Theme = 'light' | 'dark';

/**
 * Runs before paint. Theme: a saved choice wins, otherwise follow the system.
 * Motion: .less-motion when the visitor turned motion down on this site,
 * otherwise .reveal-on so scroll reveals can hide content until it scrolls in.
 */
export const themeInitScript =
  "try{var d=document.documentElement,t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;d.classList.add(localStorage.getItem('motion')==='less'?'less-motion':'reveal-on')}catch(e){}";

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {}
}

/**
 * Switches light/dark. Where View Transitions exist (and motion is on), the new theme opens
 * as a circle from `origin` (the button that was pressed; the screen centre otherwise).
 */
export function toggleTheme(origin?: { x: number; y: number }) {
  const next: Theme = getTheme() === 'dark' ? 'light' : 'dark';
  if (!document.startViewTransition || lessMotion()) return setTheme(next);

  const x = origin?.x ?? innerWidth / 2;
  const y = origin?.y ?? innerHeight / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const root = document.documentElement;
  root.classList.add('theme-vt'); // turns off the default cross-fade for this transition only
  const transition = document.startViewTransition(() => setTheme(next));
  transition.ready.then(() =>
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 550, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
    ),
  );
  transition.finished.finally(() => root.classList.remove('theme-vt'));
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  // No saved choice: keep following the system setting while the page is open.
  const media = matchMedia('(prefers-color-scheme: dark)');
  const onSystem = () => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem('theme');
    } catch {}
    if (!saved) document.documentElement.dataset.theme = media.matches ? 'dark' : 'light';
  };
  media.addEventListener('change', onSystem);
  return () => {
    observer.disconnect();
    media.removeEventListener('change', onSystem);
  };
}

/** Current site theme; 'light' during SSR. */
export function useSiteTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => 'light');
}

'use client';

import { useSyncExternalStore } from 'react';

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

export function toggleTheme() {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark');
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

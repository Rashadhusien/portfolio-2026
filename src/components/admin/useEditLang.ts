'use client';

import { useSyncExternalStore } from 'react';

type Lang = 'en' | 'ar';
const KEY = 'admin:edit-lang';
const EVENT = 'admin:edit-lang';

const read = (): Lang => {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'ar';
  } catch {
    return 'ar';
  }
};
const subscribe = (on: () => void) => {
  window.addEventListener(EVENT, on);
  window.addEventListener('storage', on);
  return () => {
    window.removeEventListener(EVENT, on);
    window.removeEventListener('storage', on);
  };
};

/** The language you last wrote in, remembered for every editor in the dashboard (Arabic first). */
export function useEditLang(): [Lang, (l: string) => void] {
  const lang = useSyncExternalStore(subscribe, read, () => 'ar' as Lang);
  const set = (l: string) => {
    try {
      localStorage.setItem(KEY, l === 'en' ? 'en' : 'ar');
    } catch {}
    window.dispatchEvent(new Event(EVENT));
  };
  return [lang, set];
}

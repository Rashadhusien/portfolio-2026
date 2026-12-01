'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { getDict, localePath, type Dict, type Locale } from './dict';

const LocaleContext = createContext<Locale>('en');

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

export function useDict(): Dict & { locale: Locale; href: (path: string) => string } {
  const locale = useLocale();
  return { ...getDict(locale), locale, href: (path: string) => localePath(locale, path) };
}

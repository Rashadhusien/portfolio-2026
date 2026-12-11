'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { Dict } from './dict-build';
import { withLive, type LiveStrings } from './settings/apply';
import { localePath, type Locale } from './locale';

export type ClientDict = Dict & {
  locale: Locale;
  href: (path: string) => string;
  /** The dashboard's changes to the chat, if any (applied when the chat loads). */
  faqLive?: LiveStrings['faq'];
  postsLive?: LiveStrings['posts'];
};

const DictContext = createContext<ClientDict | null>(null);

/** Used by the per-language providers (i18n-en / i18n-ar), so each layout bundles only its own data. */
export function DictProvider({
  dict,
  locale,
  live,
  children,
}: {
  dict: Dict;
  locale: Locale;
  /** Values saved from the dashboard, read on the server (src/lib/settings/live.ts). */
  live?: LiveStrings;
  children: ReactNode;
}) {
  const value: ClientDict = { ...withLive(dict, live), faqLive: live?.faq, postsLive: live?.posts, locale, href: (path: string) => localePath(locale, path) };
  return <DictContext.Provider value={value}>{children}</DictContext.Provider>;
}

export function useDict(): ClientDict {
  const value = useContext(DictContext);
  if (!value) throw new Error('useDict() needs a language provider (src/lib/i18n-en or i18n-ar)');
  return value;
}

export function useLocale(): Locale {
  return useDict().locale;
}

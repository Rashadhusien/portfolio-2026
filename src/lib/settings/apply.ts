import type { Dict } from '@/lib/dict-build';
import type { Locale } from '@/lib/locale';
import type { FaqLocale } from '@/lib/faq-settings/schema';
import type { LocalePortfolio } from '@/lib/portfolio/schema';
import type { SiteSettings } from './schema';

/** The part of a language's dictionary that the dashboard can change. */
export type LiveStrings = Pick<Dict, 'now' | 'nowPage'> & {
  availableFrom: string;
  /** Set only when the dashboard's projects differ from the data files (see liveWorksForClient). */
  works?: Dict['works'];
  /** Set only when the dashboard's lists differ from the data files. */
  portfolio?: LocalePortfolio;
  /** Set only when the dashboard changed the chat's questions. */
  faq?: FaqLocale;
  /** Set only when the dashboard's posts differ from the ones in the code. */
  posts?: { slug: string; title: string }[];
};

export function liveStrings(s: SiteSettings, locale: Locale): LiveStrings {
  const l = s[locale];
  return {
    availableFrom: l.availableFrom,
    now: l.now,
    nowPage: { updated: s.nowUpdated, entries: l.nowEntries },
  };
}

type LiveList = keyof LocalePortfolio;

/** The dictionary with the dashboard's values on top. */
export function withLive<D extends Pick<Dict, 'site' | 'now' | 'nowPage' | 'works' | LiveList>>(dict: D, live: LiveStrings | undefined): D {
  if (!live) return dict;
  return {
    ...dict,
    site: { ...dict.site, availableFrom: live.availableFrom },
    now: live.now,
    nowPage: live.nowPage,
    works: live.works ?? dict.works,
    ...live.portfolio,
  };
}

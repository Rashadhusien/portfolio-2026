import type { Dict } from '@/lib/dict-build';
import type { Locale } from '@/lib/locale';
import type { SiteSettings } from './schema';

/** The part of a language's dictionary that the dashboard can change. */
export type LiveStrings = Pick<Dict, 'now' | 'nowPage'> & {
  availableFrom: string;
  /** Set only when the dashboard's projects differ from the data files (see liveWorksForClient). */
  works?: Dict['works'];
};

export function liveStrings(s: SiteSettings, locale: Locale): LiveStrings {
  const l = s[locale];
  return {
    availableFrom: l.availableFrom,
    now: l.now,
    nowPage: { updated: s.nowUpdated, entries: l.nowEntries },
  };
}

/** The dictionary with the dashboard's values on top. */
export function withLive<D extends Pick<Dict, 'site' | 'now' | 'nowPage' | 'works'>>(dict: D, live: LiveStrings | undefined): D {
  if (!live) return dict;
  return {
    ...dict,
    site: { ...dict.site, availableFrom: live.availableFrom },
    now: live.now,
    nowPage: live.nowPage,
    works: live.works ?? dict.works,
  };
}

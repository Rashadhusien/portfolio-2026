import * as en from '@/lib/data';
import * as ar from '@/lib/data.ar';
import type { LocaleSettings, SiteSettings } from './schema';

const pick = (d: typeof en | typeof ar): LocaleSettings => ({
  availableFrom: d.site.availableFrom,
  now: d.now.map(({ label, text, href }) => ({ label, text, href })),
  nowEntries: d.nowPage.entries.map(({ label, title, body, href }) => ({ label, title, body, href })),
});

/**
 * The settings as written in the data files. Used to seed the database once, and as the
 * fallback when there is no database (or it can't be reached), so the site never breaks.
 */
export const defaultSettings: SiteSettings = {
  nowUpdated: en.nowPage.updated,
  en: pick(en),
  ar: pick(ar),
};

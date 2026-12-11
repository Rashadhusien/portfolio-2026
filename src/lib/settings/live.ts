import 'server-only';
import { unstable_cache } from 'next/cache';
import { getDb, hasDb } from '@/db';
import { getDict, type Dict, type Locale } from '@/lib/dict';
import { liveStrings, withLive } from './apply';
import { defaultSettings } from './defaults';
import { readSettings } from './repo';
import { SETTINGS_TAG, type SiteSettings } from './schema';

const cachedRead = unstable_cache(
  async () => (await readSettings(getDb())) ?? defaultSettings,
  ['site-settings'],
  { tags: [SETTINGS_TAG] },
);

/**
 * The site settings for public pages. Cached until the dashboard saves (updateTag(SETTINGS_TAG)),
 * so visitors never wait on the database. No database, or it fails: the values in the data files.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  if (!hasDb()) return defaultSettings;
  try {
    return await cachedRead();
  } catch (e) {
    console.error('[settings] falling back to the data files:', e);
    return defaultSettings;
  }
}

/** getDict() with the dashboard's values on top, for server components. */
export async function getLiveDict(locale: Locale): Promise<Dict> {
  return withLive(getDict(locale), liveStrings(await getSiteSettings(), locale));
}

import 'server-only';
import { unstable_cache } from 'next/cache';
import { getDb, hasDb } from '@/db';
import type { Work } from '@/lib/data.common';
import { getDict } from '@/lib/dict';
import type { Locale } from '@/lib/locale';
import { defaultProjects } from './defaults';
import { readProjects } from './repo';
import { PROJECTS_TAG, toWorks, type Projects } from './schema';

const cachedRead = unstable_cache(async () => (await readProjects(getDb())) ?? defaultProjects, ['projects'], {
  tags: [PROJECTS_TAG],
});

export async function getProjects(): Promise<Projects> {
  if (!hasDb()) return defaultProjects;
  try {
    return await cachedRead();
  } catch (e) {
    console.error('[projects] falling back to the data files:', e);
    return defaultProjects;
  }
}

/** The visible projects for one language, in site order. */
export async function getLiveWorks(locale: Locale): Promise<Work[]> {
  return toWorks(await getProjects(), locale);
}

/**
 * For client components: the live list only when it differs from the one already bundled in the
 * page's JS (the data files), so pages carry no extra data until the dashboard changes something.
 */
export async function liveWorksForClient(locale: Locale): Promise<Work[] | undefined> {
  const live = await getLiveWorks(locale);
  const bundled = getDict(locale).works;
  return JSON.stringify(live) === JSON.stringify(toWorks(defaultProjects, locale)) && live.length === bundled.length ? undefined : live;
}

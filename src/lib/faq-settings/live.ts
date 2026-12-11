import 'server-only';
import { unstable_cache } from 'next/cache';
import { getDb, hasDb } from '@/db';
import type { Locale } from '@/lib/locale';
import { defaultFaq } from './defaults';
import { readFaq } from './repo';
import { FAQ_TAG, type FaqLocale } from './schema';

const cachedRead = unstable_cache(async () => await readFaq(getDb()), ['faq'], { tags: [FAQ_TAG] });

/** The dashboard's chat changes for one language, or undefined when there are none (pages stay light). */
export async function liveFaqForClient(locale: Locale): Promise<FaqLocale | undefined> {
  if (!hasDb()) return undefined;
  try {
    const s = (await cachedRead())?.[locale];
    return s && JSON.stringify(s) !== JSON.stringify(defaultFaq[locale]) ? s : undefined;
  } catch (e) {
    console.error('[faq] using the built-in questions:', e);
    return undefined;
  }
}

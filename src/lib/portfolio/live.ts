import 'server-only';
import { unstable_cache } from 'next/cache';
import { getDb, hasDb } from '@/db';
import type { Locale } from '@/lib/locale';
import { defaultPortfolio } from './defaults';
import { readPortfolio } from './repo';
import { PORTFOLIO_TAG, type LocalePortfolio, type Portfolio } from './schema';

const cachedRead = unstable_cache(async () => (await readPortfolio(getDb())) ?? defaultPortfolio, ['portfolio'], {
  tags: [PORTFOLIO_TAG],
});

/** The lists for public pages. Cached until the dashboard saves; the data files when there is no database. */
export async function getPortfolio(): Promise<Portfolio> {
  if (!hasDb()) return defaultPortfolio;
  try {
    return await cachedRead();
  } catch (e) {
    console.error('[portfolio] falling back to the data files:', e);
    return defaultPortfolio;
  }
}

export async function getLivePortfolio(locale: Locale): Promise<LocalePortfolio> {
  return (await getPortfolio())[locale];
}

/** For client components (the chat): the lists only when the dashboard changed them. */
export async function livePortfolioForClient(locale: Locale): Promise<LocalePortfolio | undefined> {
  const live = await getLivePortfolio(locale);
  return JSON.stringify(live) === JSON.stringify(defaultPortfolio[locale]) ? undefined : live;
}

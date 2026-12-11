import * as en from '@/lib/data';
import * as ar from '@/lib/data.ar';
import { portfolio, type LocalePortfolio, type Portfolio } from './schema';

const pick = (d: typeof en | typeof ar): LocalePortfolio => ({
  experience: d.experience,
  learning: d.learning,
  services: d.services,
  testimonials: d.testimonials,
  uses: d.uses,
});

/** The lists as written in the data files: the seed, and the fallback when there is no database. */
export const defaultPortfolio: Portfolio = portfolio.parse({ en: pick(en), ar: pick(ar) });

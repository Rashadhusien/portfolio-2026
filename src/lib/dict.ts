import * as en from './data';
import * as ar from './data.ar';
import { buildDict, type Dict } from './dict-build';
import type { Locale } from './locale';

/**
 * Both dictionaries, for server code (pages, metadata, RSS, actions).
 * Client components use useDict() instead, which ships only the current language.
 */
export type { Dict, Locale };
export { locales, localePath, switchLocalePath } from './locale';

const dicts: Record<Locale, Dict> = { en: buildDict(en), ar: buildDict(ar) };

export function getDict(locale: Locale): Dict {
  return dicts[locale];
}

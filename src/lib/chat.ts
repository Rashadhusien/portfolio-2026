/**
 * The FAQ bot's matcher: no AI and no server. A question is matched to the closest entry in the
 * language's FAQ (src/lib/faq.ts, src/lib/faq.ar.ts) by keywords, and every answer is built from
 * the site's own data, so the bot never says anything the site doesn't.
 */
import type { ClientDict } from './i18n-client';

export type ChatLink = { label: string; url: string };
export type Reply = { text: string; links?: ChatLink[] };
export type FaqEntry = {
  id: string;
  /** The question as a suggestion button. */
  q: string;
  /** Words that point to this entry. One word matches inside longer words ("project" in "projects"). */
  keys: string[];
  answer: (d: ClientDict) => Reply;
};
export type Faq = {
  greeting: (d: ClientDict) => Reply;
  fallback: (d: ClientDict) => Reply;
  entries: FaqEntry[];
  /** Shown first, in this order. */
  start: string[];
};

/** Lower case, no Arabic diacritics, one form of alef / ya / ta marbuta, no punctuation. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** The best entry for a question, or null when nothing fits. */
export function match(faq: Faq, question: string): FaqEntry | null {
  const query = normalize(question);
  if (!query) return null;
  const words = query.split(' ');
  let best: FaqEntry | null = null;
  let bestScore = 0;
  for (const entry of faq.entries) {
    let score = 0;
    for (const raw of entry.keys) {
      const key = normalize(raw);
      if (!key) continue;
      const hit = key.includes(' ')
        ? query.includes(key)
        : words.some((w) => w === key || (key.length >= 4 && w.includes(key)));
      // Phrases and longer words are more specific than short ones. On a tie the earlier entry wins,
      // so the FAQ lists intents (price, contact…) before topics (services, projects…).
      if (hit) score += key.includes(' ') ? 3 : key.length >= 5 ? 2 : 1;
    }
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  return best;
}

/** Joins a list the way people write it: list(['a','b','c'], ', ', ' and ') → "a, b and c". */
export function list(items: string[], comma: string, and: string): string {
  if (items.length < 2) return items.join('');
  return items.slice(0, -1).join(comma) + and + items.at(-1);
}

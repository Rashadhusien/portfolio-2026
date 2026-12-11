import type { ChatLink, Faq, FaqEntry, Reply } from '@/lib/chat';
import type { ClientDict } from '@/lib/i18n-client';
import type { FaqItem, FaqLocale } from './schema';

/** The dashboard's version of a built-in FAQ, as plain data (no functions). */
export function faqToSettings(faq: Faq): FaqLocale {
  return {
    entries: faq.entries.map((e) => ({ id: e.id, builtIn: true, q: e.q, keys: e.keys, text: '', links: [] })),
    start: faq.start,
  };
}

const fill = (text: string, d: ClientDict) =>
  text
    .replaceAll('{name}', d.site.shortName)
    .replaceAll('{email}', d.site.email)
    .replaceAll('{city}', d.site.city)
    .replaceAll('{available}', d.site.availableFrom);

const linkFor = (l: ChatLink, d: ClientDict): ChatLink => ({ label: l.label, url: l.url.startsWith('/') ? d.href(l.url) : l.url });

function written(item: FaqItem): (d: ClientDict) => Reply {
  return (d) => ({ text: fill(item.text, d), links: item.links.length ? item.links.map((l) => linkFor(l, d)) : undefined });
}

/** The FAQ the chat uses: the built-in one with the dashboard's changes on top. */
export function applyFaq(faq: Faq, s: FaqLocale | undefined): Faq {
  if (!s) return faq;
  const builtIn = new Map(faq.entries.map((e) => [e.id, e]));
  const entries: FaqEntry[] = [];
  for (const item of s.entries) {
    if (item.hidden) continue;
    const base = builtIn.get(item.id);
    if (item.builtIn && !base) continue; // removed from the code since
    entries.push({ id: item.id, q: item.q, keys: item.keys, answer: item.text || !base ? written(item) : base.answer });
  }
  // Built-in questions added to the code after the last save.
  const known = new Set(s.entries.map((e) => e.id));
  for (const e of faq.entries) if (!known.has(e.id)) entries.push(e);
  const shown = new Set(entries.map((e) => e.id));
  return { ...faq, entries, start: s.start.filter((id) => shown.has(id)) };
}

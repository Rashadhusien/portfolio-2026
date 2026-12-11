import type { Locale } from '@/lib/locale';
import type { Episode, RoadmapTree } from './repo';

/** The text in the page's language, or the other one (with its lang) when it's missing. */
export function pick(locale: Locale, en: string, ar: string): { text: string; lang: Locale } {
  if (locale === 'ar') return ar ? { text: ar, lang: 'ar' } : { text: en, lang: 'en' };
  return en ? { text: en, lang: 'en' } : { text: ar, lang: 'ar' };
}

export const isOut = (e: Pick<Episode, 'stage' | 'youtubeId'>) => e.stage === 'published' && Boolean(e.youtubeId);

export function counts(r: RoadmapTree) {
  const all = r.nodes.flatMap((n) => n.episodes);
  return { topics: r.nodes.length, episodes: all.length, out: all.filter(isOut).length };
}

/** Published episodes of a roadmap, in watching order (for prev / next). */
export const outEpisodes = (r: RoadmapTree) => r.nodes.flatMap((n) => n.episodes.filter(isOut).map((e) => ({ ...e, node: n })));

export const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

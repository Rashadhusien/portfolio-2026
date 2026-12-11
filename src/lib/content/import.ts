import type { RoadmapTree } from './repo';
import type { RoadmapInput, Stage } from './schema';

/*
 * Reads the production boards in D:\cody (markdown tables) into roadmaps. Pure: the files come in
 * as strings (scripts/content-sync.mts reads them), so it can be tested.
 * Rows are matched by source_key, so a sync only ADDS what's new and moves stages forward;
 * titles, links and summaries edited in the dashboard are never overwritten.
 */

export type SourceEpisode = { key: string; slug: string; part: number; format: 'long' | 'short'; stage: Stage; titleAr: string };
export type SourceNode = { key: string; slug: string; titleAr: string; titleEn?: string; episodes: SourceEpisode[] };
export type SourceRoadmap = Omit<RoadmapInput, 'id' | 'nodes' | 'sourceKey'> & { key: string; nodes: SourceNode[] };

const ORDER: Record<Stage, number> = { planned: 0, in_progress: 1, published: 2 };

/** Board stages → site stages. "published" needs a YouTube link, which only the dashboard has. */
export function mapStage(raw: string): Stage {
  const s = raw.trim().toLowerCase();
  if (/^(outline|script|recorded|edited|published)/.test(s)) return 'in_progress';
  return 'planned';
}

function rows(md: string): string[][] {
  return md
    .split(/\r?\n/)
    .filter((l) => /^\|/.test(l.trim()) && !/^\|\s*-/.test(l.trim()))
    .map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
}

function section(md: string, start: RegExp, end?: RegExp): string {
  const lines = md.split(/\r?\n/);
  const a = lines.findIndex((l) => start.test(l));
  if (a < 0) return '';
  const rest = lines.slice(a + 1);
  const b = end ? rest.findIndex((l) => end.test(l)) : -1;
  return (b < 0 ? rest : rest.slice(0, b)).join('\n');
}

const pad = (n: number) => String(n).padStart(2, '0');

/** course/STATUS.md: one row per episode. Sections come from the course plan (videos per section). */
export function parseCourse(status: string, sections: { name: string; en: string; videos: number }[], meta: Omit<SourceRoadmap, 'nodes'>): SourceRoadmap {
  const eps = rows(status)
    .filter((r) => /^EP\d+$/.test(r[0]))
    .map((r) => ({ n: Number(r[0].slice(2)), title: r[1], stage: mapStage(r[2] ?? '') }));
  let first = 1;
  const nodes: SourceNode[] = sections.map((s, i) => {
    const range = eps.filter((e) => e.n >= first && e.n < first + s.videos);
    first += s.videos;
    return {
      key: `course:s${i + 1}`,
      slug: `section-${i + 1}`,
      titleAr: s.name,
      titleEn: s.en,
      episodes: range.map((e) => ({ key: `course:EP${pad(e.n)}`, slug: `ep${pad(e.n)}`, part: 1, format: 'long', stage: e.stage, titleAr: e.title })),
    };
  });
  return { ...meta, nodes };
}

/** dsa/PLAN.md (topics) + dsa/STATUS.md (parts and stage of the topics that started). */
export function parseDsa(plan: string, status: string, meta: Omit<SourceRoadmap, 'nodes'>): SourceRoadmap {
  const topics = rows(section(plan, /^## الحلقات/, /^## /))
    .map((r) => ({ n: Number((r[0].match(/^\d+/) ?? [''])[0]), title: r[1] }))
    .filter((t) => t.n > 0 && t.title);
  const started = new Map<number, { parts: number; stage: Stage }>();
  for (const r of rows(status)) {
    const m = r[0].match(/^T(\d+)\s*·/);
    if (m) started.set(Number(m[1]), { parts: Number(r[1]) || 0, stage: mapStage(r[2] ?? '') });
  }
  const nodes = topics.map((t) => {
    const s = started.get(t.n);
    const slug = `t${pad(t.n)}`;
    return {
      key: `dsa:T${pad(t.n)}`,
      slug,
      titleAr: t.title,
      episodes: Array.from({ length: s?.parts ?? 0 }, (_, i) => ({
        key: `dsa:T${pad(t.n)}:${i + 1}`,
        slug: `${slug}-part-${i + 1}`,
        part: i + 1,
        format: 'short' as const,
        stage: s!.stage,
        titleAr: `${t.title} · ${i + 1}`,
      })),
    };
  });
  return { ...meta, nodes };
}

const SHORT_TRACKS: Record<string, { slug: string; en: string }> = {
  DSY: { slug: 'design-system', en: 'Design systems in a minute' },
  SW: { slug: 'software-design', en: 'Software design in a minute' },
  SD: { slug: 'system-design', en: 'System design in a minute' },
  AR: { slug: 'architecture', en: 'Architecture in a minute' },
};

/** shorts/STATUS.md: one "## Title (CODE)" section per track, one row per short. */
export function parseShorts(status: string): SourceRoadmap[] {
  const out: SourceRoadmap[] = [];
  const lines = status.split(/\r?\n/);
  lines.forEach((l, i) => {
    const m = l.match(/^## (.+?)\s*\(([A-Z]+)\)\s*$/);
    if (!m || !SHORT_TRACKS[m[2]]) return;
    const [, titleAr, code] = m;
    const track = SHORT_TRACKS[code];
    const body = section(lines.slice(i).join('\n'), /^## /, /^## /);
    const nodes: SourceNode[] = rows(body)
      .filter((r) => new RegExp(`^${code}\\d+$`).test(r[0]))
      .map((r) => {
        const slug = r[0].toLowerCase();
        return { key: `shorts:${r[0]}`, slug, titleAr: r[1], episodes: [{ key: `shorts:${r[0]}:1`, slug, part: 1, format: 'short', stage: mapStage(r[2] ?? ''), titleAr: r[1] }] };
      });
    out.push({
      key: `shorts:${code}`,
      slug: track.slug,
      kind: 'shorts',
      color: 'mustard',
      titleAr,
      titleEn: track.en,
      summaryAr: '',
      summaryEn: '',
      playlistUrl: null,
      visible: false,
      position: 10 + out.length,
      nodes,
    });
  });
  return out;
}

/** Source + what's in the database → the roadmap to save. Dashboard edits always win. */
export function mergeSource(src: SourceRoadmap, existing: RoadmapTree | undefined, newId: () => string): RoadmapInput {
  const oldNodes = new Map((existing?.nodes ?? []).filter((n) => n.sourceKey).map((n) => [n.sourceKey!, n]));
  const fromSource = new Set(src.nodes.map((n) => n.key));
  const nodes: RoadmapInput['nodes'] = src.nodes.map((sn) => {
    const on = oldNodes.get(sn.key);
    const oldEps = new Map((on?.episodes ?? []).filter((e) => e.sourceKey).map((e) => [e.sourceKey!, e]));
    const fromSourceEps = new Set(sn.episodes.map((e) => e.key));
    const eps = sn.episodes.map((se) => {
      const oe = oldEps.get(se.key);
      if (oe) {
        const stage = ORDER[se.stage] > ORDER[oe.stage as Stage] ? se.stage : (oe.stage as Stage);
        return { ...oe, stage, titleAr: oe.titleAr || se.titleAr };
      }
      return {
        id: newId(), slug: se.slug, part: se.part, format: se.format, stage: se.stage, titleEn: '', titleAr: se.titleAr,
        summaryEn: '', summaryAr: '', youtubeId: null, publishedAt: null, durationSec: null, sourceKey: se.key,
      };
    });
    // Episodes added by hand in the dashboard stay, after the synced ones.
    const manual = (on?.episodes ?? []).filter((e) => !e.sourceKey || !fromSourceEps.has(e.sourceKey));
    const base = on
      ? { id: on.id, slug: on.slug, titleEn: on.titleEn || sn.titleEn || '', titleAr: on.titleAr || sn.titleAr, summaryEn: on.summaryEn, summaryAr: on.summaryAr }
      : { id: newId(), slug: sn.slug, titleEn: sn.titleEn ?? '', titleAr: sn.titleAr, summaryEn: '', summaryAr: '' };
    return { ...base, sourceKey: sn.key, episodes: [...eps, ...manual] as RoadmapInput['nodes'][number]['episodes'] };
  });
  const manualNodes = (existing?.nodes ?? []).filter((n) => !n.sourceKey || !fromSource.has(n.sourceKey)) as unknown as RoadmapInput['nodes'];
  const head = existing
    ? {
        id: existing.id, slug: existing.slug, kind: existing.kind as RoadmapInput['kind'], color: existing.color as RoadmapInput['color'],
        titleEn: existing.titleEn, titleAr: existing.titleAr, summaryEn: existing.summaryEn, summaryAr: existing.summaryAr,
        playlistUrl: existing.playlistUrl, visible: existing.visible, position: existing.position,
      }
    : { id: newId(), slug: src.slug, kind: src.kind, color: src.color, titleEn: src.titleEn, titleAr: src.titleAr, summaryEn: src.summaryEn, summaryAr: src.summaryAr, playlistUrl: src.playlistUrl, visible: src.visible, position: src.position };
  return { ...head, sourceKey: src.key, nodes: [...nodes, ...manualNodes] };
}

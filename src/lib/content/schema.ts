import { z } from 'zod';
import { safeHref } from '@/lib/settings/schema';

/* One roadmap with its nodes and episodes, as the dashboard edits it and the site reads it. */

export const STAGES = ['planned', 'in_progress', 'published'] as const;
export const KINDS = ['course', 'series', 'shorts'] as const;
export const COLORS = ['red', 'teal', 'mustard'] as const;
export const FORMATS = ['long', 'short'] as const;
export type Stage = (typeof STAGES)[number];

export const CONTENT_TAG = 'content';

const id = z.string().uuid().or(z.string().regex(/^[a-z0-9-]{8,64}$/));
export const contentId = id;
export const slug = z
  .string()
  .trim()
  .toLowerCase()
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use a-z, 0-9 and dashes');
const text = (max: number) => z.string().trim().max(max);
const optionalUrl = z.preprocess((v) => (typeof v === 'string' && v.trim() === '' ? null : v), safeHref.nullable());

/** The 11-character id from a YouTube link (watch, youtu.be, shorts, embed) or the id itself. */
export function parseYoutubeId(input: string): string | null {
  const v = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(v)) return v;
  try {
    const u = new URL(v);
    if (!/(^|\.)youtube\.com$|(^|\.)youtube-nocookie\.com$|^youtu\.be$/.test(u.hostname)) return null;
    const fromPath = u.hostname === 'youtu.be' ? u.pathname.slice(1) : u.pathname.match(/^\/(?:shorts|embed|live)\/([^/?#]+)/)?.[1];
    const found = fromPath || u.searchParams.get('v') || '';
    return /^[A-Za-z0-9_-]{11}$/.test(found) ? found : null;
  } catch {
    return null;
  }
}

const youtube = z.preprocess(
  (v) => (typeof v === 'string' ? (v.trim() === '' ? null : (parseYoutubeId(v) ?? v)) : v),
  z.string().regex(/^[A-Za-z0-9_-]{11}$/, 'Paste a YouTube link or video id').nullable(),
);

export const episodeInput = z.object({
  id,
  slug,
  part: z.coerce.number().int().min(1).max(99),
  format: z.enum(FORMATS),
  stage: z.enum(STAGES),
  titleEn: text(160),
  titleAr: text(160),
  summaryEn: text(2000),
  summaryAr: text(2000),
  youtubeId: youtube,
  publishedAt: z.preprocess((v) => (v === '' ? null : v), z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable()),
  durationSec: z.preprocess((v) => (v === '' || v === undefined ? null : v), z.coerce.number().int().min(1).max(36000).nullable()),
  sourceKey: z.string().max(80).nullable().optional(),
});

export const nodeInput = z.object({
  id,
  slug,
  titleEn: text(160),
  titleAr: text(160),
  summaryEn: text(1000),
  summaryAr: text(1000),
  sourceKey: z.string().max(80).nullable().optional(),
  episodes: z.array(episodeInput).max(60),
});

export const roadmapInput = z
  .object({
    id,
    slug,
    kind: z.enum(KINDS),
    color: z.enum(COLORS),
    titleEn: text(120),
    titleAr: text(120),
    summaryEn: text(600),
    summaryAr: text(600),
    playlistUrl: optionalUrl,
    visible: z.boolean(),
    position: z.coerce.number().int().min(0).max(999),
    sourceKey: z.string().max(80).nullable().optional(),
    nodes: z.array(nodeInput).max(80),
  })
  .superRefine((r, ctx) => {
    if (!r.titleEn && !r.titleAr) ctx.addIssue({ code: 'custom', path: ['titleAr'], message: 'Give the roadmap a title' });
    const seen = new Set<string>();
    r.nodes.forEach((n, i) => {
      if (seen.has('n:' + n.slug)) ctx.addIssue({ code: 'custom', path: ['nodes', i, 'slug'], message: `Two topics use "${n.slug}"` });
      seen.add('n:' + n.slug);
      n.episodes.forEach((e, j) => {
        if (seen.has('e:' + e.slug)) ctx.addIssue({ code: 'custom', path: ['nodes', i, 'episodes', j, 'slug'], message: `Two episodes use "${e.slug}"` });
        seen.add('e:' + e.slug);
        if (e.stage === 'published' && !e.youtubeId) {
          ctx.addIssue({ code: 'custom', path: ['nodes', i, 'episodes', j, 'youtubeId'], message: 'A published episode needs its YouTube link' });
        }
      });
    });
  });

export type EpisodeInput = z.infer<typeof episodeInput>;
export type NodeInput = z.infer<typeof nodeInput>;
export type RoadmapInput = z.infer<typeof roadmapInput>;

/* The dashboard edits one piece at a time (Phase 34): the roadmap's own fields, one topic, one episode. */

export const roadmapMetaInput = z
  .object({
    id,
    slug,
    kind: z.enum(KINDS),
    color: z.enum(COLORS),
    titleEn: text(120),
    titleAr: text(120),
    summaryEn: text(600),
    summaryAr: text(600),
    playlistUrl: optionalUrl,
    visible: z.boolean(),
    position: z.coerce.number().int().min(0).max(999),
  })
  .refine((r) => r.titleEn || r.titleAr, { path: ['titleAr'], message: 'Give the roadmap a title' });

export const topicInput = nodeInput.omit({ episodes: true, sourceKey: true }).extend({ roadmapId: id });

export const episodeEdit = episodeInput
  .omit({ sourceKey: true })
  .extend({ roadmapId: id, nodeId: id })
  .refine((e) => e.stage !== 'published' || e.youtubeId, { path: ['youtubeId'], message: 'A published episode needs its YouTube link' });

/** Several episodes at once: a new stage, or another topic. */
export const bulkInput = z
  .object({ roadmapId: id, ids: z.array(id).min(1).max(200), stage: z.enum(STAGES).optional(), nodeId: id.optional() })
  .refine((b) => Boolean(b.stage) !== Boolean(b.nodeId), { message: 'Pick a stage or a topic' });

/** A new order: topics of a roadmap (no parent), or episodes of one topic. */
export const orderInput = z.object({ roadmapId: id, nodeId: id.optional(), ids: z.array(id).min(1).max(200) });

export type RoadmapMetaInput = z.infer<typeof roadmapMetaInput>;
export type TopicInput = z.infer<typeof topicInput>;
export type EpisodeEdit = z.infer<typeof episodeEdit>;
export type BulkInput = z.infer<typeof bulkInput>;

'use client';

import { createContext, useContext, useActionState, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Confirm } from './Confirm';
import { Switch } from './ui/switch';
import { useSaveToast } from './useSaveToast';
import { saveRoadmapAction, type ContentSaveState } from '@/lib/actions/admin-content';
import { COLORS, KINDS, STAGES, parseYoutubeId, type EpisodeInput, type NodeInput, type RoadmapInput } from '@/lib/content/schema';

const input =
  'min-h-11 w-full rounded-lg border border-line bg-paper-raised px-3 py-2 text-base focus-visible:border-red';
const small = 'min-h-11 min-w-11 rounded-lg border border-line px-2 text-sm font-semibold disabled:opacity-40 mouse:hover:border-red';
const stageStyle: Record<string, string> = {
  published: 'bg-teal-soft text-teal-ink',
  in_progress: 'bg-mustard-soft text-ink',
  planned: 'bg-ink/10 text-ink-muted',
};

const uid = () => crypto.randomUUID();
const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

function move<T>(list: T[], i: number, by: number): T[] {
  const j = i + by;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function Field({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-ink-muted mb-1 block text-xs font-semibold">{label}</span>
      {children}
    </label>
  );
}

/** English and Arabic side by side on wide screens, one under the other on phones. */
function Pair({ label, en, ar, onEn, onAr, long = false, max }: { label: string; en: string; ar: string; onEn: (v: string) => void; onAr: (v: string) => void; long?: boolean; max: number }) {
  const El = long ? 'textarea' : 'input';
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <Field label={`${label} · English`}>
        <El className={input + (long ? ' min-h-24' : '')} value={en} maxLength={max} onChange={(e) => onEn(e.target.value)} />
      </Field>
      <Field label={`${label} · العربي`}>
        <El dir="rtl" lang="ar" className={input + (long ? ' min-h-24' : '')} value={ar} maxLength={max} onChange={(e) => onAr(e.target.value)} />
      </Field>
    </div>
  );
}

function Tools({ i, count, onMove, onRemove, what }: { i: number; count: number; onMove: (by: number) => void; onRemove: () => void; what: string }) {
  return (
    <div className="flex gap-2">
      <button type="button" className={small} onClick={() => onMove(-1)} disabled={i === 0} aria-label={`Move ${what} up`}>
        ↑
      </button>
      <button type="button" className={small} onClick={() => onMove(1)} disabled={i === count - 1} aria-label={`Move ${what} down`}>
        ↓
      </button>
      <Confirm label={`Remove ${what}`} title={`Remove this ${what}?`} description="It goes from the site when you save." onConfirm={onRemove}>
        <Trash2 />
      </Confirm>
    </div>
  );
}

/** Which episodes are saved, and which have a written lesson (for the "Written lesson" link). */
const Lessons = createContext<{ saved: Set<string>; written: Set<string> }>({ saved: new Set(), written: new Set() });

function LessonLink({ id }: { id: string }) {
  const { saved, written } = useContext(Lessons);
  if (!saved.has(id)) return <p className="text-ink-muted text-xs">Save the roadmap to write this episode’s lesson.</p>;
  return (
    <a href={`/admin/content/lesson/${id}`} className="border-line inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm font-semibold mouse:hover:border-red">
      ✎ Written lesson {written.has(id) ? <span className="bg-teal-soft text-teal-ink rounded-full px-2 text-xs">written</span> : <span className="text-ink-muted text-xs">empty</span>}
    </a>
  );
}

function EpisodeEditor({ e, onChange, tools }: { e: EpisodeInput; onChange: (e: EpisodeInput) => void; tools: React.ReactNode }) {
  const set = <K extends keyof EpisodeInput>(k: K, v: EpisodeInput[K]) => onChange({ ...e, [k]: v });
  const [link, setLink] = useState(e.youtubeId ? `https://youtu.be/${e.youtubeId}` : '');
  const linkOk = !link || parseYoutubeId(link);
  return (
    <details className="border-line rounded-xl border">
      <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 px-3 py-2">
        <span dir="auto" className="min-w-0 truncate text-start text-sm font-semibold">
          {e.titleEn || <span lang="ar">{e.titleAr}</span> || e.slug}
        </span>
        <span className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-xs ${stageStyle[e.stage]}`}>{e.stage.replace('_', ' ')}</span>
      </summary>
      <div className="space-y-3 border-t border-line p-3">
        <Pair label="Title" en={e.titleEn} ar={e.titleAr} onEn={(v) => set('titleEn', v)} onAr={(v) => set('titleAr', v)} max={160} />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Field label="Stage">
            <select className={input} value={e.stage} onChange={(ev) => set('stage', ev.target.value as EpisodeInput['stage'])}>
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s.replace('_', ' ')}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Format">
            <select className={input} value={e.format} onChange={(ev) => set('format', ev.target.value as EpisodeInput['format'])}>
              <option value="long">long video</option>
              <option value="short">short</option>
            </select>
          </Field>
          <Field label="Part">
            <input type="number" inputMode="numeric" min={1} max={99} className={input} value={e.part} onChange={(ev) => set('part', Number(ev.target.value) || 1)} />
          </Field>
          <Field label="Address (slug)">
            <input dir="ltr" className={input} value={e.slug} onChange={(ev) => set('slug', slugify(ev.target.value))} />
          </Field>
        </div>
        <Field label="YouTube link">
          <input
            dir="ltr"
            inputMode="url"
            className={input + (linkOk ? '' : ' border-red')}
            placeholder="https://youtu.be/…"
            value={link}
            onChange={(ev) => {
              setLink(ev.target.value);
              const id = parseYoutubeId(ev.target.value);
              onChange({ ...e, youtubeId: id, ...(id && e.stage !== 'published' ? { stage: 'published', publishedAt: e.publishedAt ?? new Date().toISOString().slice(0, 10) } : {}) });
            }}
          />
          {!linkOk && <span className="text-red-ink mt-1 block text-xs">Not a YouTube link.</span>}
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Published on">
            <input type="date" className={input} value={e.publishedAt ?? ''} onChange={(ev) => set('publishedAt', ev.target.value || null)} />
          </Field>
          <Field label="Length (seconds)">
            <input type="number" inputMode="numeric" min={1} className={input} value={e.durationSec ?? ''} onChange={(ev) => set('durationSec', ev.target.value ? Number(ev.target.value) : null)} />
          </Field>
        </div>
        <Pair label="Summary" long en={e.summaryEn} ar={e.summaryAr} onEn={(v) => set('summaryEn', v)} onAr={(v) => set('summaryAr', v)} max={2000} />
        <LessonLink id={e.id} />
        {tools}
      </div>
    </details>
  );
}

function NodeEditor({ n, index, onChange, tools }: { n: NodeInput; index: number; onChange: (n: NodeInput) => void; tools: React.ReactNode }) {
  const set = <K extends keyof NodeInput>(k: K, v: NodeInput[K]) => onChange({ ...n, [k]: v });
  const out = n.episodes.filter((e) => e.stage === 'published').length;
  const setEps = (episodes: EpisodeInput[]) => onChange({ ...n, episodes });
  return (
    <details className="border-line bg-paper-raised rounded-2xl border">
      <summary className="flex min-h-14 cursor-pointer items-center gap-3 px-4 py-2">
        <span className="text-ink-muted font-mono text-xs">{String(index + 1).padStart(2, '0')}</span>
        <span dir="auto" className="min-w-0 flex-1 truncate text-start font-semibold">{n.titleEn || <span lang="ar">{n.titleAr}</span> || n.slug}</span>
        <span className="text-ink-muted shrink-0 font-mono text-xs">
          {out}/{n.episodes.length}
        </span>
      </summary>
      <div className="space-y-4 border-t border-line p-4">
        <Pair label="Topic" en={n.titleEn} ar={n.titleAr} onEn={(v) => set('titleEn', v)} onAr={(v) => set('titleAr', v)} max={160} />
        <Field label="Address (slug)" className="max-w-xs">
          <input dir="ltr" className={input} value={n.slug} onChange={(e) => set('slug', slugify(e.target.value))} />
        </Field>
        <Pair label="Short description" long en={n.summaryEn} ar={n.summaryAr} onEn={(v) => set('summaryEn', v)} onAr={(v) => set('summaryAr', v)} max={1000} />

        <div className="space-y-2">
          <p className="text-ink-muted text-xs font-semibold">Episodes</p>
          {n.episodes.map((e, i) => (
            <EpisodeEditor
              key={e.id}
              e={e}
              onChange={(v) => setEps(n.episodes.map((x, k) => (k === i ? v : x)))}
              tools={<Tools what="episode" i={i} count={n.episodes.length} onMove={(by) => setEps(move(n.episodes, i, by))} onRemove={() => setEps(n.episodes.filter((_, k) => k !== i))} />}
            />
          ))}
          <button
            type="button"
            className={small + ' px-4'}
            onClick={() =>
              setEps([
                ...n.episodes,
                {
                  id: uid(), slug: `${n.slug}-${n.episodes.length + 1}`.slice(0, 80), part: n.episodes.length + 1, format: n.episodes.at(-1)?.format ?? 'long',
                  stage: 'planned', titleEn: '', titleAr: '', summaryEn: '', summaryAr: '', youtubeId: null, publishedAt: null, durationSec: null, sourceKey: null,
                },
              ])
            }
          >
            + Add episode
          </button>
        </div>
        {tools}
      </div>
    </details>
  );
}

export function RoadmapEditor({ initial, lessons }: { initial: RoadmapInput; lessons: { saved: string[]; written: string[] } }) {
  const [lessonSets] = useState(() => ({ saved: new Set(lessons.saved), written: new Set(lessons.written) }));
  const [r, setR] = useState<RoadmapInput>(initial);
  const [state, action, pending] = useActionState<ContentSaveState, FormData>(saveRoadmapAction, { status: 'idle' });
  useSaveToast(state);
  const set = <K extends keyof RoadmapInput>(k: K, v: RoadmapInput[K]) => setR({ ...r, [k]: v });
  const setNodes = (nodes: NodeInput[]) => setR({ ...r, nodes });
  const missingAr = r.nodes.flatMap((n) => n.episodes).filter((e) => e.stage === 'published' && !e.titleAr).length;
  const missingEn = r.nodes.flatMap((n) => n.episodes).filter((e) => e.stage === 'published' && !e.titleEn).length;

  return (
    <Lessons.Provider value={lessonSets}>
    <form action={action} className="mt-6 space-y-8">
      <input type="hidden" name="payload" value={JSON.stringify(r)} />

      <section className="space-y-4">
        <label className="border-line flex min-h-12 items-center gap-3 rounded-xl border px-4">
          <Switch checked={r.visible} onCheckedChange={(v) => set('visible', v)} />
          <span className="font-semibold">Show on the site</span>
        </label>
        <Pair label="Title" en={r.titleEn} ar={r.titleAr} onEn={(v) => set('titleEn', v)} onAr={(v) => set('titleAr', v)} max={120} />
        <Pair label="Summary" long en={r.summaryEn} ar={r.summaryAr} onEn={(v) => set('summaryEn', v)} onAr={(v) => set('summaryAr', v)} max={600} />
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <Field label="Address (slug)">
            <input dir="ltr" className={input} value={r.slug} onChange={(e) => set('slug', slugify(e.target.value))} />
          </Field>
          <Field label="Kind">
            <select className={input} value={r.kind} onChange={(e) => set('kind', e.target.value as RoadmapInput['kind'])}>
              {KINDS.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </Field>
          <Field label="Colour">
            <select className={input} value={r.color} onChange={(e) => set('color', e.target.value as RoadmapInput['color'])}>
              {COLORS.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </Field>
          <Field label="Order on /content">
            <input type="number" inputMode="numeric" min={0} className={input} value={r.position} onChange={(e) => set('position', Number(e.target.value) || 0)} />
          </Field>
        </div>
        <Field label="Playlist link (optional)">
          <input dir="ltr" inputMode="url" className={input} placeholder="https://www.youtube.com/playlist?list=…" value={r.playlistUrl ?? ''} onChange={(e) => set('playlistUrl', e.target.value || null)} />
        </Field>
      </section>

      {(missingAr > 0 || missingEn > 0) && (
        <p role="status" className="bg-mustard-soft text-ink rounded-lg px-3 py-2 text-sm">
          {missingEn > 0 && `${missingEn} published episode(s) have no English title (the Arabic one shows instead). `}
          {missingAr > 0 && `${missingAr} have no Arabic title.`}
        </p>
      )}

      <section className="space-y-3">
        <h2 className="text-ink-muted text-sm font-semibold tracking-wide uppercase">Topics ({r.nodes.length})</h2>
        {r.nodes.map((n, i) => (
          <NodeEditor
            key={n.id}
            n={n}
            index={i}
            onChange={(v) => setNodes(r.nodes.map((x, k) => (k === i ? v : x)))}
            tools={<Tools what="topic" i={i} count={r.nodes.length} onMove={(by) => setNodes(move(r.nodes, i, by))} onRemove={() => setNodes(r.nodes.filter((_, k) => k !== i))} />}
          />
        ))}
        <button
          type="button"
          className={small + ' px-4'}
          onClick={() => setNodes([...r.nodes, { id: uid(), slug: `topic-${r.nodes.length + 1}`, titleEn: '', titleAr: '', summaryEn: '', summaryAr: '', sourceKey: null, episodes: [] }])}
        >
          + Add topic
        </button>
      </section>

      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 flex flex-wrap items-center gap-3 border-t border-line bg-paper/95 py-3 backdrop-blur md:bottom-0">
        <button disabled={pending} className="bg-red text-on-red min-h-12 rounded-xl px-6 font-semibold disabled:opacity-60 mouse:hover:bg-red-ink">
          {pending ? 'Saving…' : 'Save'}
        </button>
        <p aria-live="polite" className="text-sm">
          {state.status === 'error' && <span className="text-red-ink">{state.message}</span>}
        </p>
        {state.status === 'error' && state.issues && (
          <ul className="text-red-ink w-full list-inside list-disc text-sm">
            {state.issues.slice(0, 8).map((i) => (
              <li key={i.path + i.message}>
                <code dir="ltr">{i.path}</code>: {i.message}
              </li>
            ))}
          </ul>
        )}
      </div>
    </form>
    </Lessons.Provider>
  );
}

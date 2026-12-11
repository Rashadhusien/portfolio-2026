'use client';

import { Trash2, Wand2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useActionState, useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { deleteEpisodeAction, saveEpisodeAction, youtubeTitleAction, type ContentSaveState } from '@/lib/actions/admin-content';
import { FORMATS, STAGES, parseYoutubeId } from '@/lib/content/schema';
import { thumb } from '@/lib/content/view';
import { LessonEditor } from '../LessonEditor';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useSaveToast } from '../useSaveToast';
import { useUnsavedChanges } from '../useUnsavedChanges';
import { Field, IssueList, Pair, STAGE_LABEL, input, slugify } from './fields';

/** The episode as the form holds it: the link and length as typed (the server reads them). */
export type EpisodeDraft = {
  id: string;
  roadmapId: string;
  nodeId: string;
  slug: string;
  part: number;
  format: string;
  stage: string;
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  youtubeId: string;
  publishedAt: string;
  durationSec: string;
};

type Tab = 'details' | 'lesson' | 'seo';

const mmss = (s: string) => {
  const n = Number(s);
  if (!n) return null;
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
};

/** How the page looks in Google, in one language. */
function SearchPreview({ lang, title, roadmap, summary, url }: { lang: 'en' | 'ar'; title: string; roadmap: string; summary: string; url: string }) {
  const full = `${title} · ${roadmap}`;
  const desc = summary.slice(0, 160) || roadmap;
  const warn = [
    !title && 'No title in this language: the other one shows.',
    full.length > 65 && `The title is ${full.length} characters; Google cuts it near 60.`,
    !summary && 'No summary: Google shows the roadmap’s name instead.',
    summary.length > 160 && `The summary is ${summary.length} characters; only the first 160 are used.`,
  ].filter(Boolean) as string[];
  return (
    <div className="border-line rounded-2xl border p-4" dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang}>
      <p className="text-ink-muted mb-2 text-xs font-semibold" dir="ltr">
        {lang === 'ar' ? 'Arabic page' : 'English page'}
      </p>
      <p className="text-ink-muted truncate text-xs" dir="ltr">
        {url}
      </p>
      <p className="text-red-ink mt-1 line-clamp-1 text-lg">{full}</p>
      <p className="mt-1 line-clamp-2 text-sm">{desc}</p>
      {warn.length > 0 && (
        <ul className="bg-mustard-soft text-ink mt-3 space-y-1 rounded-lg px-3 py-2 text-xs" dir="ltr">
          {warn.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * One episode, in three tabs. Details and SEO are one form (Save, or Ctrl+S); the lesson saves on its own.
 * Leaving with unsaved changes asks first.
 */
export function EpisodeWorkspace({
  initial,
  lesson,
  topics,
  roadmap,
  startTab,
  isNew,
}: {
  initial: EpisodeDraft;
  lesson: { en: string; ar: string };
  topics: { id: string; title: string }[];
  roadmap: { slug: string; titleEn: string; titleAr: string; site: string };
  startTab: Tab;
  isNew: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(startTab);
  const [e, setE] = useState(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [lessonDirty, setLessonDirty] = useState(false);
  const [ytTitle, setYtTitle] = useState<string | null>(null);
  const [, startLookup] = useTransition();
  const firstField = useRef<HTMLDivElement>(null);
  const [state, action, pending] = useActionState<ContentSaveState, FormData>(async (prev, fd) => {
    const res = await saveEpisodeAction(prev, fd);
    if (res.status === 'saved') {
      setSaved(String(fd.get('payload')));
      router.refresh();
    }
    return res;
  }, { status: 'idle' });
  useSaveToast(state);
  const dirty = JSON.stringify(e) !== saved;
  useUnsavedChanges(dirty || lessonDirty);
  const set = <K extends keyof EpisodeDraft>(k: K, v: EpisodeDraft[K]) => setE((x) => ({ ...x, [k]: v }));
  const onLessonDirty = useCallback((d: boolean) => setLessonDirty(d), []);

  const switchTab = (v: string) => {
    setTab(v as Tab);
    const q = new URLSearchParams(window.location.search);
    q.set('tab', v);
    q.delete('new');
    window.history.replaceState(null, '', `?${q}`);
  };

  // Ctrl+S / ⌘S saves the form of the tab you're on.
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.defaultPrevented || ev.key.toLowerCase() !== 's' || !(ev.metaKey || ev.ctrlKey)) return;
      ev.preventDefault();
      (document.getElementById(tab === 'lesson' ? 'lesson-form' : 'episode-form') as HTMLFormElement | null)?.requestSubmit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab]);

  // A new episode starts with the cursor in its Arabic title.
  useEffect(() => {
    if (isNew) firstField.current?.querySelector('input')?.focus();
  }, [isNew]);

  const videoId = parseYoutubeId(e.youtubeId);
  const linkOk = !e.youtubeId.trim() || videoId;
  const onLink = (v: string) => {
    const id = parseYoutubeId(v);
    setE((x) => ({
      ...x,
      youtubeId: v,
      // A link means the video is out: publish it, dated today unless a date is set.
      ...(id && x.stage !== 'published' ? { stage: 'published', publishedAt: x.publishedAt || new Date().toISOString().slice(0, 10) } : {}),
    }));
    setYtTitle(null);
    if (id)
      startLookup(async () => {
        setYtTitle(await youtubeTitleAction(id));
      });
  };

  const rt = { en: roadmap.titleEn || roadmap.titleAr, ar: roadmap.titleAr || roadmap.titleEn };
  const path = `/content/${roadmap.slug}/${e.slug}`;

  return (
    <Tabs value={tab} onValueChange={switchTab} className="mt-6">
      <TabsList className="w-full sm:w-auto">
        <TabsTrigger value="details" className="flex-1 px-5 sm:flex-none">
          Details {dirty && <span aria-label="not saved" className="bg-red ms-1 size-2 rounded-full" />}
        </TabsTrigger>
        <TabsTrigger value="lesson" className="flex-1 px-5 sm:flex-none">
          Lesson {lessonDirty && <span aria-label="not saved" className="bg-red ms-1 size-2 rounded-full" />}
        </TabsTrigger>
        <TabsTrigger value="seo" className="flex-1 px-5 sm:flex-none">
          SEO
        </TabsTrigger>
      </TabsList>

      <form id="episode-form" action={action}>
        <input type="hidden" name="payload" value={JSON.stringify(e)} />
      </form>

      <TabsContent value="details" forceMount className="mt-6 space-y-6 data-[state=inactive]:hidden">
        <div ref={firstField}>
          <Pair label="Title" en={e.titleEn} ar={e.titleAr} onEn={(v) => set('titleEn', v)} onAr={(v) => set('titleAr', v)} max={160} />
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <Field
            label="YouTube link"
            hint={!linkOk ? <span className="text-red-ink">Not a YouTube link.</span> : 'Pasting a link marks the episode out, dated today.'}
          >
            <input dir="ltr" inputMode="url" className={input + (linkOk ? '' : ' border-red')} placeholder="https://youtu.be/…" value={e.youtubeId} onChange={(ev) => onLink(ev.target.value)} />
          </Field>
          {videoId && (
            // eslint-disable-next-line @next/next/no-img-element -- a small YouTube thumbnail in the dashboard
            <img src={thumb(videoId)} alt="" width={160} height={90} className="border-line aspect-video w-40 rounded-lg border object-cover" />
          )}
        </div>
        {ytTitle && ytTitle !== e.titleEn && ytTitle !== e.titleAr && (
          <div className="bg-ink/5 flex flex-wrap items-center gap-3 rounded-xl p-3 text-sm">
            <span className="min-w-0 flex-1">
              YouTube calls it <b dir="auto">“{ytTitle}”</b>
            </span>
            <Button type="button" variant="outline" size="lg" onClick={() => set(/[؀-ۿ]/.test(ytTitle) ? 'titleAr' : 'titleEn', ytTitle)}>
              <Wand2 /> Use as the {/[؀-ۿ]/.test(ytTitle) ? 'Arabic' : 'English'} title
            </Button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Field label="Stage">
            <select className={input} value={e.stage} onChange={(ev) => set('stage', ev.target.value)}>
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {STAGE_LABEL[s]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Topic">
            <select className={input} value={e.nodeId} onChange={(ev) => set('nodeId', ev.target.value)}>
              {topics.map((t, i) => (
                <option key={t.id} value={t.id}>
                  {String(i + 1).padStart(2, '0')} · {t.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Format">
            <select className={input} value={e.format} onChange={(ev) => set('format', ev.target.value)}>
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  {f === 'long' ? 'Long video' : 'Short'}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Part">
            <input type="number" inputMode="numeric" min={1} max={99} className={input} value={e.part} onChange={(ev) => set('part', Number(ev.target.value) || 1)} />
          </Field>
          <Field label="Published on">
            <input type="date" className={input} value={e.publishedAt} onChange={(ev) => set('publishedAt', ev.target.value)} />
          </Field>
          <Field label="Length (seconds)" hint={mmss(e.durationSec) ?? 'Optional'}>
            <input type="number" inputMode="numeric" min={1} className={input} value={e.durationSec} onChange={(ev) => set('durationSec', ev.target.value)} />
          </Field>
        </div>

        <Pair label="Summary" long en={e.summaryEn} ar={e.summaryAr} onEn={(v) => set('summaryEn', v)} onAr={(v) => set('summaryAr', v)} max={2000} />

        <details className="border-line rounded-2xl border p-4">
          <summary className="text-red-ink min-h-11 cursor-pointer content-center font-semibold">Delete this episode</summary>
          <form action={deleteEpisodeAction} className="mt-3 space-y-3" onSubmit={(ev) => !window.confirm('Delete this episode and its lesson? It can’t be undone.') && ev.preventDefault()}>
            <input type="hidden" name="roadmapId" value={e.roadmapId} />
            <input type="hidden" name="nodeId" value={initial.nodeId} />
            <input type="hidden" name="id" value={e.id} />
            <p className="text-sm">The episode and its written lesson go. It can’t be undone.</p>
            <Button variant="destructive" size="lg">
              <Trash2 /> Delete episode
            </Button>
          </form>
        </details>
      </TabsContent>

      <TabsContent value="seo" forceMount className="mt-6 space-y-6 data-[state=inactive]:hidden">
        <Field label="Address (slug)" hint={<span dir="ltr">{path}</span>} className="max-w-md">
          <input dir="ltr" className={input} value={e.slug} onChange={(ev) => set('slug', slugify(ev.target.value))} />
        </Field>
        <p className="text-ink-muted text-sm">
          Changing the address breaks links people already shared. Search engines use the title and the summary below; edit them under Details.
        </p>
        <div className="grid gap-4 lg:grid-cols-2">
          <SearchPreview lang="ar" title={e.titleAr || e.titleEn} roadmap={rt.ar} summary={e.summaryAr || e.summaryEn} url={`${roadmap.site}/ar${path}`} />
          <SearchPreview lang="en" title={e.titleEn || e.titleAr} roadmap={rt.en} summary={e.summaryEn || e.summaryAr} url={`${roadmap.site}${path}`} />
        </div>
        {!videoId && <p className="bg-mustard-soft text-ink rounded-lg px-3 py-2 text-sm">The page shows on the site (and in search) once the episode has its YouTube link.</p>}
      </TabsContent>

      <TabsContent value="lesson" forceMount className="mt-6 data-[state=inactive]:hidden">
        <LessonEditor id={e.id} slug={e.slug} initial={lesson} onDirtyChange={onLessonDirty} />
      </TabsContent>

      {tab !== 'lesson' && (
        <div className="border-line bg-paper/95 sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 mt-8 flex flex-wrap items-center gap-3 border-t py-3 backdrop-blur md:bottom-0">
          <Button size="lg" form="episode-form" disabled={pending || !dirty}>
            {pending ? 'Saving…' : 'Save episode'}
          </Button>
          <span aria-live="polite" className="text-ink-muted text-sm">
            {dirty ? 'Not saved yet · Ctrl+S' : 'Saved'}
          </span>
          {state.status === 'error' && <IssueList issues={state.issues} />}
        </div>
      )}
    </Tabs>
  );
}

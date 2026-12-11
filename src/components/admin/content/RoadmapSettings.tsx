'use client';

import { Settings2 } from 'lucide-react';
import { useActionState, useState } from 'react';
import { deleteRoadmapAction, saveRoadmapMetaAction, type ContentSaveState } from '@/lib/actions/admin-content';
import { COLORS, KINDS, type RoadmapMetaInput } from '@/lib/content/schema';
import { Button } from '../ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '../ui/sheet';
import { Switch } from '../ui/switch';
import { useSaveToast } from '../useSaveToast';
import { useUnsavedChanges } from '../useUnsavedChanges';
import { Field, IssueList, Pair, input, slugify } from './fields';

/** The roadmap's own fields in a side sheet (from the bottom on phones), with delete at the end. */
export function RoadmapSettings({ initial, deleteError }: { initial: RoadmapMetaInput; deleteError?: boolean }) {
  const [open, setOpen] = useState(Boolean(deleteError));
  const [r, setR] = useState(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [state, action, pending] = useActionState<ContentSaveState, FormData>(async (prev, fd) => {
    const res = await saveRoadmapMetaAction(prev, fd);
    if (res.status === 'saved') setSaved(String(fd.get('payload')));
    return res;
  }, { status: 'idle' });
  useSaveToast(state);
  const dirty = JSON.stringify(r) !== saved;
  useUnsavedChanges(dirty);
  const set = <K extends keyof RoadmapMetaInput>(k: K, v: RoadmapMetaInput[K]) => setR({ ...r, [k]: v });

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next && dirty && !window.confirm('Close without saving the settings?')) return;
        if (!next) setR(JSON.parse(saved) as RoadmapMetaInput);
        setOpen(next);
      }}
    >
      <SheetTrigger asChild>
        <Button size="lg" variant="outline">
          <Settings2 /> Settings
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Roadmap settings</SheetTitle>
          <SheetDescription>How it shows on /content. Topics and episodes are edited on the page.</SheetDescription>
        </SheetHeader>
        <form action={action} className="space-y-5 px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          <input type="hidden" name="payload" value={JSON.stringify(r)} />
          <label className="border-line flex min-h-12 items-center gap-3 rounded-xl border px-4">
            <Switch checked={r.visible} onCheckedChange={(v) => set('visible', v)} />
            <span className="font-semibold">Show on the site</span>
          </label>
          <Pair label="Title" en={r.titleEn} ar={r.titleAr} onEn={(v) => set('titleEn', v)} onAr={(v) => set('titleAr', v)} max={120} />
          <Pair label="Summary" long en={r.summaryEn} ar={r.summaryAr} onEn={(v) => set('summaryEn', v)} onAr={(v) => set('summaryAr', v)} max={600} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Address (slug)" hint={<span dir="ltr">/content/{r.slug}</span>}>
              <input dir="ltr" className={input} value={r.slug} onChange={(e) => set('slug', slugify(e.target.value))} />
            </Field>
            <Field label="Order on /content">
              <input type="number" inputMode="numeric" min={0} className={input} value={r.position} onChange={(e) => set('position', Number(e.target.value) || 0)} />
            </Field>
            <Field label="Kind">
              <select className={input} value={r.kind} onChange={(e) => set('kind', e.target.value as RoadmapMetaInput['kind'])}>
                {KINDS.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </Field>
            <Field label="Colour">
              <select className={input} value={r.color} onChange={(e) => set('color', e.target.value as RoadmapMetaInput['color'])}>
                {COLORS.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Playlist link (optional)">
            <input
              dir="ltr"
              inputMode="url"
              className={input}
              placeholder="https://www.youtube.com/playlist?list=…"
              value={r.playlistUrl ?? ''}
              onChange={(e) => set('playlistUrl', e.target.value || null)}
            />
          </Field>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" disabled={pending || !dirty}>
              {pending ? 'Saving…' : 'Save settings'}
            </Button>
            {dirty && <span className="text-ink-muted text-sm">Not saved yet</span>}
            {state.status === 'error' && <IssueList issues={state.issues} />}
          </div>
        </form>

        <details className="border-line mx-4 mb-8 rounded-2xl border p-4" open={deleteError}>
          <summary className="text-red-ink min-h-11 cursor-pointer content-center font-semibold">Delete this roadmap</summary>
          <form action={deleteRoadmapAction} className="mt-3 space-y-3">
            <input type="hidden" name="id" value={initial.id} />
            <input type="hidden" name="slug" value={initial.slug} />
            <p className="text-sm">
              Deletes it with all its topics, episodes and lessons. It can’t be undone. Type <code dir="ltr">{initial.slug}</code> to confirm.
            </p>
            {deleteError && (
              <p role="alert" className="text-red-ink text-sm">
                The name didn’t match.
              </p>
            )}
            <input name="confirm" dir="ltr" autoComplete="off" aria-label="Type the address to confirm" className={input + ' max-w-xs'} />
            <Button variant="destructive" size="lg">
              Delete forever
            </Button>
          </form>
        </details>
      </SheetContent>
    </Sheet>
  );
}

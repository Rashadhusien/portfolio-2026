'use client';

import { useActionState, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { toast } from 'sonner';
import { savePostAction } from '@/lib/actions/admin-blog';
import type { SaveState } from '@/lib/actions/admin-settings';
import { lf, type PostInput } from '@/lib/posts/schema';
import { Button } from './ui/button';
import { MarkdownEditor } from './MarkdownEditor';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Textarea } from './ui/textarea';
import { LangMark } from './LangMark';
import { useEditLang } from './useEditLang';
import { useLocalDraft } from './useLocalDraft';
import { useSaveToast } from './useSaveToast';

type Locale = 'en' | 'ar';
type Mode = 'draft' | 'now' | 'later';

const noop = () => () => {};
/** True in the browser only: times are shown in the browser's own time zone. */
const useIsClient = () => useSyncExternalStore(noop, () => true, () => false);

/** ISO time ↔ the value of <input type="datetime-local"> in this browser's time zone. */
function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null);

function F({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-ink-muted text-xs font-semibold">
        {label}
      </Label>
      {children}
      {hint && <p className="text-ink-muted text-xs">{hint}</p>}
    </div>
  );
}

export function BlogEditor({ id, initial, justSaved }: { id: string; initial: PostInput; justSaved?: boolean }) {
  const [p, setP] = useState<PostInput>(() => ({ ...initial, body: { en: lf(initial.body.en), ar: lf(initial.body.ar) } }));
  const [mode, setMode] = useState<Mode>(initial.status === 'draft' ? 'draft' : initial.publishAt ? 'later' : 'now');
  const [state, action, pending] = useActionState<SaveState, FormData>(savePostAction, { status: 'idle' });
  const client = useIsClient();
  const [lang, setLang] = useEditLang();
  const [saved] = useState<PostInput>(() => ({ ...initial, body: { en: lf(initial.body.en), ar: lf(initial.body.ar) } }));
  const { banner } = useLocalDraft(`post:${id}`, p, saved, setP);
  useSaveToast(state);
  useEffect(() => {
    if (justSaved) toast.success('Saved. The site is updated.');
  }, [justSaved]);

  const set = <K extends keyof PostInput>(k: K, v: PostInput[K]) => setP((x) => ({ ...x, [k]: v }));
  const setText = (k: 'title' | 'description' | 'body', l: Locale, v: string) => setP((x) => ({ ...x, [k]: { ...x[k], [l]: v } }));

  const payload: PostInput = {
    ...p,
    status: mode === 'draft' ? 'draft' : 'published',
    publishAt: mode === 'later' ? p.publishAt : null,
  };

  const MODES: { v: Mode; label: string }[] = [
    { v: 'draft', label: 'Draft' },
    { v: 'now', label: 'Published' },
    { v: 'later', label: 'Publish later' },
  ];

  return (
    <form action={action} className="mt-6 space-y-8">
      {banner}
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="payload" value={JSON.stringify(payload)} />

      <section className="space-y-4">
        <div role="radiogroup" aria-label="Status" className="bg-ink/5 grid grid-cols-3 gap-1 rounded-xl p-1 md:inline-grid">
          {MODES.map((m, i) => (
            <button
              key={m.v}
              type="button"
              role="radio"
              aria-checked={mode === m.v}
              tabIndex={mode === m.v ? 0 : -1}
              onClick={() => setMode(m.v)}
              onKeyDown={(ev) => {
                // Arrow keys move between the choices, as in any radio group (Arabic pages read right to left).
                const rtl = getComputedStyle(ev.currentTarget).direction === 'rtl';
                const step = { ArrowDown: 1, ArrowUp: -1, ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[ev.key];
                if (!step) return;
                ev.preventDefault();
                const next = MODES[(i + step + MODES.length) % MODES.length];
                setMode(next.v);
                (ev.currentTarget.parentElement?.children[MODES.indexOf(next)] as HTMLElement | undefined)?.focus();
              }}
              className="aria-checked:bg-paper-raised aria-checked:text-red-ink min-h-11 rounded-lg px-3 text-sm font-semibold aria-checked:shadow-sm md:px-5"
            >
              {m.label}
            </button>
          ))}
        </div>
        {mode === 'draft' && <p className="text-ink-muted text-sm">Drafts show on the preview site only, never on the live site.</p>}
        {mode === 'later' && client && (
          <F id="publish-at" label="Goes live at" hint="Your time. The post appears within an hour of it.">
            <Input
              id="publish-at"
              type="datetime-local"
              className="md:max-w-xs"
              value={toLocalInput(p.publishAt)}
              onChange={(e) => set('publishAt', fromLocalInput(e.target.value))}
            />
          </F>
        )}
        <div className="grid gap-4 md:grid-cols-3">
          <F id="slug" label="Address" hint="/blog/…">
            <Input
              id="slug"
              dir="ltr"
              value={p.slug}
              onChange={(e) => set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-'))}
            />
          </F>
          <F id="date" label="Date on the post">
            <Input id="date" type="date" dir="ltr" value={p.date} onChange={(e) => set('date', e.target.value)} />
          </F>
          <F id="tags" label="Tags" hint="Commas between them.">
            <Input
              id="tags"
              dir="ltr"
              defaultValue={p.tags.join(', ')}
              onChange={(e) =>
                set(
                  'tags',
                  e.target.value
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean),
                )
              }
            />
          </F>
        </div>
      </section>

      <Tabs value={lang} onValueChange={setLang}>
        <TabsList className="w-full md:w-auto">
          <TabsTrigger value="ar" lang="ar" className="px-6">
            العربي <LangMark done={Boolean(p.title.ar.trim() && p.body.ar.trim())} />
          </TabsTrigger>
          <TabsTrigger value="en" className="px-6">
            English <LangMark done={Boolean(p.title.en.trim() && p.body.en.trim())} />
          </TabsTrigger>
        </TabsList>
        {(['ar', 'en'] as const).map((l) => (
          <TabsContent key={l} value={l} className="mt-4 space-y-4 data-[state=inactive]:hidden" forceMount>
            <F id={`title-${l}`} label="Title">
              <Input id={`title-${l}`} dir={l === 'ar' ? 'rtl' : 'ltr'} value={p.title[l]} onChange={(e) => setText('title', l, e.target.value)} />
            </F>
            <F id={`desc-${l}`} label="Description" hint="Under the title, in search results and when shared.">
              <Textarea
                id={`desc-${l}`}
                dir={l === 'ar' ? 'rtl' : 'ltr'}
                className="min-h-20"
                value={p.description[l]}
                onChange={(e) => setText('description', l, e.target.value)}
              />
            </F>
            <MarkdownEditor
              locale={l}
              slug={p.slug}
              title={p.title[l] || p.title[l === 'ar' ? 'en' : 'ar']}
              other={p.body[l === 'ar' ? 'en' : 'ar']}
              value={p.body[l]}
              onChange={(v) => setText('body', l, v)}
            />
          </TabsContent>
        ))}
      </Tabs>

      <div className="border-line bg-paper/95 sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 flex flex-wrap items-center gap-3 border-t py-3 backdrop-blur md:bottom-0">
        <Button size="lg" disabled={pending}>
          {pending ? 'Saving…' : mode === 'draft' ? 'Save draft' : 'Save'}
        </Button>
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
  );
}

'use client';

import { Bold, Code, Heading2, ImagePlus, Info, Link2, List } from 'lucide-react';
import { useActionState, useEffect, useRef, useState, useSyncExternalStore, useTransition, type ReactNode } from 'react';
import { toast } from 'sonner';
import { previewMarkdownAction, savePostAction } from '@/lib/actions/admin-blog';
import type { SaveState } from '@/lib/actions/admin-settings';
import { lf, type PostInput } from '@/lib/posts/schema';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Textarea } from './ui/textarea';
import { IMAGE_TYPES, uploadImage } from './uploadImage';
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

/** Markdown with a small toolbar and the site's own rendering next to it (or in its own tab on phones). */
function BodyEditor({ locale, slug, value, onChange }: { locale: Locale; slug: string; value: string; onChange: (v: string) => void }) {
  const area = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [view, setView] = useState<'write' | 'preview'>('write');
  const [preview, setPreview] = useState<ReactNode>(null);
  const [rendering, startRender] = useTransition();
  const [uploading, setUploading] = useState(false);
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  // Render a moment after typing stops.
  useEffect(() => {
    const t = setTimeout(() => {
      startRender(async () => setPreview(await previewMarkdownAction(value)));
    }, 700);
    return () => clearTimeout(t);
  }, [value]);

  /** Wraps the selection (or a placeholder) and selects what was inserted. */
  const insert = (before: string, after = '', placeholder = '') => {
    const el = area.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const picked = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + picked + after + value.slice(e);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + before.length, s + before.length + picked.length);
    });
  };
  /** Like insert, on its own lines (blank line before and after). */
  const block = (before: string, after = '', placeholder = '') => {
    const s = area.current?.selectionStart ?? value.length;
    const head = value.slice(0, s);
    const lead = s === 0 || head.endsWith('\n\n') ? '' : head.endsWith('\n') ? '\n' : '\n\n';
    insert(lead + before, `${after}\n\n`, placeholder);
  };

  const addImage = async (f: File | undefined) => {
    if (!f) return;
    setUploading(true);
    try {
      const url = await uploadImage('blog', slug, f);
      block('![', `](${url})`, ar ? 'وصف الصورة' : 'What the picture shows');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (file.current) file.current.value = '';
    }
  };

  const ar = locale === 'ar';
  // [label, icon, on its own lines?, before, after, placeholder]
  const tools: [string, ReactNode, boolean, string, string, string][] = [
    ['Heading', <Heading2 key="h" />, true, '## ', '', ar ? 'عنوان' : 'Heading'],
    ['Bold', <Bold key="b" />, false, '**', '**', ar ? 'كلام مهم' : 'bold text'],
    ['Link', <Link2 key="l" />, false, '[', '](https://)', ar ? 'اللينك' : 'link text'],
    ['List', <List key="li" />, true, '- ', '', ar ? 'أول نقطة' : 'First point'],
    ['Code block', <Code key="c" />, true, '```ts\n', '\n```', 'const x = 1;'],
    ['Callout', <Info key="i" />, true, '> [!TIP]\n> ', '', ar ? 'معلومة مهمة' : 'Something worth knowing'],
  ];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-1">
          {tools.map(([label, icon, own, before, after, placeholder]) => (
            <Button
              key={label}
              type="button"
              variant="ghost"
              size="icon"
              aria-label={label}
              title={label}
              onClick={() => (own ? block(before, after, placeholder) : insert(before, after, placeholder))}
            >
              {icon}
            </Button>
          ))}
          <Button type="button" variant="ghost" size="icon" aria-label="Add a picture" title="Add a picture" disabled={uploading} onClick={() => file.current?.click()}>
            <ImagePlus />
          </Button>
          <input ref={file} type="file" accept={IMAGE_TYPES} className="sr-only" tabIndex={-1} onChange={(e) => addImage(e.target.files?.[0])} />
        </div>
        <div className="bg-ink/5 flex rounded-lg p-1 lg:hidden" role="group" aria-label="View">
          {(['write', 'preview'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className="aria-pressed:bg-paper-raised min-h-11 rounded-md px-4 text-sm font-semibold capitalize aria-pressed:shadow-sm"
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Textarea
          ref={area}
          id={`body-${locale}`}
          dir={dir}
          aria-label="Text (Markdown)"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`min-h-[60svh] font-mono leading-relaxed ${view === 'write' ? '' : 'hidden lg:block'}`}
          placeholder={locale === 'ar' ? 'اكتب هنا… ## عنوان، **كلام مهم**، ```كود```' : 'Write here… ## Heading, **bold**, ```code```'}
        />
        <div
          aria-label="Preview"
          aria-busy={rendering}
          dir={dir}
          lang={locale}
          className={`post-body border-line bg-paper min-h-[60svh] overflow-x-auto rounded-xl border px-4 py-2 lg:max-h-[80svh] lg:overflow-y-auto ${view === 'preview' ? '' : 'hidden lg:block'} ${rendering ? 'opacity-70' : ''}`}
        >
          {value.trim() ? preview : <p className="text-ink-muted py-4 text-sm">The preview shows here.</p>}
        </div>
      </div>
      <p className="text-ink-muted text-xs">
        Markdown. A callout starts with <code dir="ltr">&gt; [!NOTE]</code>, <code dir="ltr">[!TIP]</code> or <code dir="ltr">[!WARNING]</code>. HTML is not
        allowed.
      </p>
    </div>
  );
}

export function BlogEditor({ id, initial, justSaved }: { id: string; initial: PostInput; justSaved?: boolean }) {
  const [p, setP] = useState<PostInput>(() => ({ ...initial, body: { en: lf(initial.body.en), ar: lf(initial.body.ar) } }));
  const [mode, setMode] = useState<Mode>(initial.status === 'draft' ? 'draft' : initial.publishAt ? 'later' : 'now');
  const [state, action, pending] = useActionState<SaveState, FormData>(savePostAction, { status: 'idle' });
  const client = useIsClient();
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
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="payload" value={JSON.stringify(payload)} />

      <section className="space-y-4">
        <div role="radiogroup" aria-label="Status" className="bg-ink/5 grid grid-cols-3 gap-1 rounded-xl p-1 md:inline-grid">
          {MODES.map((m) => (
            <button
              key={m.v}
              type="button"
              role="radio"
              aria-checked={mode === m.v}
              onClick={() => setMode(m.v)}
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

      <Tabs defaultValue="en">
        <TabsList className="w-full md:w-auto">
          <TabsTrigger value="en" className="px-6">
            English
          </TabsTrigger>
          <TabsTrigger value="ar" lang="ar" className="px-6">
            العربي
          </TabsTrigger>
        </TabsList>
        {(['en', 'ar'] as const).map((l) => (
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
            <BodyEditor locale={l} slug={p.slug} value={p.body[l]} onChange={(v) => setText('body', l, v)} />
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

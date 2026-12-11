'use client';

import { upload } from '@vercel/blob/client';
import { ArrowLeft, ArrowRight, ImagePlus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useActionState, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { SaveState } from '@/lib/actions/admin-settings';
import { saveProjectAction } from '@/lib/actions/admin-projects';
import type { Project, ProjectText } from '@/lib/projects/schema';
import { Confirm } from './Confirm';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Textarea } from './ui/textarea';
import { useSaveToast } from './useSaveToast';

/*
 * One project: the shared parts (address, links, screenshots, tags) and the words in each language.
 * Lists are edited one item per line; results as "value | label".
 */

type Draft = Omit<Project, 'tags' | 'en' | 'ar'> & { tags: string; en: TextDraft; ar: TextDraft };
type TextDraft = Omit<ProjectText, 'highlights' | 'learned' | 'results'> & { highlights: string; learned: string; results: string };

const toDraft = (p: Project): Draft => ({
  ...p,
  tags: p.tags.join('\n'),
  en: textDraft(p.en),
  ar: textDraft(p.ar),
});
function textDraft(t: ProjectText): TextDraft {
  return { ...t, highlights: t.highlights.join('\n'), learned: t.learned.join('\n'), results: t.results.map((r) => `${r.value} | ${r.label}`).join('\n') };
}
const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);
function fromText(t: TextDraft): ProjectText {
  return {
    ...t,
    highlights: lines(t.highlights),
    learned: lines(t.learned),
    results: lines(t.results).map((l) => {
      const [value, ...rest] = l.split('|');
      return { value: value.trim(), label: rest.join('|').trim() };
    }),
  };
}
const fromDraft = (d: Draft): Project => ({ ...d, tags: lines(d.tags), en: fromText(d.en), ar: fromText(d.ar) });

function F({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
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

function TextFields({ t, set, rtl, prefix }: { t: TextDraft; set: (t: TextDraft) => void; rtl: boolean; prefix: string }) {
  const dir = rtl ? 'rtl' : 'ltr';
  const field = (k: keyof TextDraft) => ({
    id: `${prefix}-${k}`,
    dir,
    value: t[k] ?? '',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set({ ...t, [k]: e.target.value }),
  });
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <F id={`${prefix}-name`} label="Name">
          <Input {...field('name')} />
        </F>
        <F id={`${prefix}-category`} label="Kind of project">
          <Input {...field('category')} />
        </F>
      </div>
      <F id={`${prefix}-summary`} label="Summary">
        <Textarea className="min-h-28" {...field('summary')} />
      </F>
      <F id={`${prefix}-role`} label="Your role">
        <Input {...field('role')} />
      </F>
      <div className="grid gap-4 md:grid-cols-2">
        <F id={`${prefix}-challenge`} label="The challenge (optional)">
          <Textarea className="min-h-28" {...field('challenge')} />
        </F>
        <F id={`${prefix}-solution`} label="What you built (optional)">
          <Textarea className="min-h-28" {...field('solution')} />
        </F>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <F id={`${prefix}-highlights`} label="Highlights" hint="One per line.">
          <Textarea className="min-h-28" {...field('highlights')} />
        </F>
        <F id={`${prefix}-learned`} label="What you learned" hint="One per line.">
          <Textarea className="min-h-28" {...field('learned')} />
        </F>
      </div>
      <F id={`${prefix}-results`} label="Results" hint='One per line: "3,000+ | people visited the site".'>
        <Textarea className="min-h-24" {...field('results')} />
      </F>
    </div>
  );
}

/** Desktop or phone screenshot, from the picture's own shape. */
async function kindOf(file: File): Promise<'desktop' | 'mobile'> {
  try {
    const bmp = await createImageBitmap(file);
    return bmp.width >= bmp.height ? 'desktop' : 'mobile';
  } catch {
    return 'desktop';
  }
}

function GalleryEditor({ slug, gallery, onChange }: { slug: string; gallery: Project['gallery']; onChange: (g: Project['gallery']) => void }) {
  const [busy, setBusy] = useState(0);
  const file = useRef<HTMLInputElement>(null);
  // Uploads finish one by one; always add to the newest list.
  const latest = useRef(gallery);
  useEffect(() => {
    latest.current = gallery;
  }, [gallery]);

  const add = async (files: FileList | null) => {
    for (const f of Array.from(files ?? [])) {
      if (f.size > 5 * 1024 * 1024) {
        toast.error(`${f.name} is over 5 MB.`);
        continue;
      }
      setBusy((n) => n + 1);
      try {
        const [blob, kind] = await Promise.all([
          upload(`work/${slug || 'new'}/${f.name.replace(/[^\w.\-]+/g, '-')}`, f, { access: 'public', handleUploadUrl: '/api/admin/upload' }),
          kindOf(f),
        ]);
        latest.current = [...latest.current, { src: blob.url, kind }];
        onChange(latest.current);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'Upload failed');
      } finally {
        setBusy((n) => n - 1);
      }
    }
    if (file.current) file.current.value = '';
  };

  const move = (i: number, by: number) => {
    const j = i + by;
    if (j < 0 || j >= gallery.length) return;
    const next = [...gallery];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {gallery.map((g, i) => (
          <li key={g.src} className="border-line bg-paper-raised overflow-hidden rounded-xl border">
            <div className={`relative ${g.kind === 'mobile' ? 'aspect-[9/16] max-h-56 mx-auto' : 'aspect-video'}`}>
              <Image src={g.src} alt={`Screenshot ${i + 1}`} fill sizes="(min-width: 768px) 240px, 45vw" className="object-cover object-top" />
            </div>
            <div className="flex flex-wrap items-center gap-1.5 p-2">
              <select
                aria-label={`Screenshot ${i + 1} is a`}
                className="border-input min-h-11 flex-1 rounded-md border bg-transparent px-2 text-base"
                value={g.kind}
                onChange={(e) => onChange(gallery.map((x, k) => (k === i ? { ...x, kind: e.target.value as 'desktop' | 'mobile' } : x)))}
              >
                <option value="desktop">Desktop</option>
                <option value="mobile">Phone</option>
              </select>
              <Button type="button" variant="outline" size="icon" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move screenshot ${i + 1} earlier`}>
                <ArrowLeft className="rtl:rotate-180" />
              </Button>
              <Button type="button" variant="outline" size="icon" disabled={i === gallery.length - 1} onClick={() => move(i, 1)} aria-label={`Move screenshot ${i + 1} later`}>
                <ArrowRight className="rtl:rotate-180" />
              </Button>
              <Confirm label={`Remove screenshot ${i + 1}`} title="Remove this screenshot?" description="It goes from the project when you save." onConfirm={() => onChange(gallery.filter((_, k) => k !== i))}>
                <Trash2 />
              </Confirm>
            </div>
          </li>
        ))}
      </ul>
      <input ref={file} type="file" accept="image/webp,image/avif,image/png,image/jpeg" multiple className="sr-only" id="gallery-upload" onChange={(e) => add(e.target.files)} />
      <Button type="button" variant="outline" size="lg" disabled={busy > 0} onClick={() => file.current?.click()}>
        <ImagePlus />
        {busy > 0 ? `Uploading ${busy}…` : 'Add screenshots'}
      </Button>
      <p className="text-ink-muted text-xs">WebP, AVIF, PNG or JPEG, up to 5 MB each. The first desktop screenshot is the project card.</p>
    </div>
  );
}

export function ProjectEditor({ initial, original, justSaved }: { initial: Project; original: string; justSaved?: boolean }) {
  const [d, setD] = useState<Draft>(() => toDraft(initial));
  const [state, action, pending] = useActionState<SaveState, FormData>(saveProjectAction, { status: 'idle' });
  useSaveToast(state);
  useEffect(() => {
    if (justSaved) toast.success('Saved. The site is updated.');
  }, [justSaved]);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const shared = (k: 'slug' | 'year' | 'url' | 'repo' | 'video') => ({
    id: `p-${k}`,
    dir: 'ltr' as const,
    value: d[k] ?? '',
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(k, e.target.value),
  });

  return (
    <form action={action} className="mt-6 space-y-8">
      <input type="hidden" name="original" value={original} />
      <input type="hidden" name="payload" value={JSON.stringify(fromDraft(d))} />

      <section className="space-y-4">
        <label className="border-line flex min-h-12 items-center gap-3 rounded-xl border px-4">
          <Switch checked={!d.hidden} onCheckedChange={(v) => set('hidden', !v)} />
          <span className="font-semibold">Show on the site</span>
        </label>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <F id="p-slug" label="Address" hint="/work/…">
            <Input {...shared('slug')} onChange={(e) => set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-'))} />
          </F>
          <F id="p-year" label="Year">
            <Input inputMode="numeric" {...shared('year')} />
          </F>
          <F id="p-url" label="Live site">
            <Input inputMode="url" placeholder="https://…" {...shared('url')} />
          </F>
          <F id="p-repo" label="Code (optional)">
            <Input inputMode="url" placeholder="https://github.com/…" {...shared('repo')} />
          </F>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <F id="p-tags" label="Stack" hint="One per line.">
            <Textarea id="p-tags" dir="ltr" className="min-h-24" value={d.tags} onChange={(e) => set('tags', e.target.value)} />
          </F>
          <F id="p-video" label="Video (optional)" hint="A /videos/… file without .webm. The project page plays it.">
            <Input {...shared('video')} />
          </F>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-ink-muted text-sm font-semibold tracking-wide uppercase">Screenshots</h2>
        <GalleryEditor slug={d.slug} gallery={d.gallery} onChange={(g) => set('gallery', g)} />
      </section>

      <section className="space-y-3">
        <h2 className="text-ink-muted text-sm font-semibold tracking-wide uppercase">The story</h2>
        <Tabs defaultValue="en">
          <TabsList className="w-full md:w-auto">
            <TabsTrigger value="en" className="px-6">
              English
            </TabsTrigger>
            <TabsTrigger value="ar" lang="ar" className="px-6">
              العربي
            </TabsTrigger>
          </TabsList>
          <TabsContent value="en" className="mt-4 data-[state=inactive]:hidden" forceMount>
            <TextFields prefix="en" t={d.en} set={(t) => set('en', t)} rtl={false} />
          </TabsContent>
          <TabsContent value="ar" className="mt-4 data-[state=inactive]:hidden" forceMount>
            <TextFields prefix="ar" t={d.ar} set={(t) => set('ar', t)} rtl />
          </TabsContent>
        </Tabs>
      </section>

      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 flex flex-wrap items-center gap-3 border-t border-line bg-paper/95 py-3 backdrop-blur md:bottom-0">
        <Button size="lg" disabled={pending}>
          {pending ? 'Saving…' : 'Save'}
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

'use client';

import { useActionState, useEffect, useState } from 'react';
import { saveLessonAction, type ContentSaveState } from '@/lib/actions/admin-content';
import { lf } from '@/lib/posts/schema';
import { MarkdownEditor } from './MarkdownEditor';
import { Button } from './ui/button';
import { LangMark as Mark } from './LangMark';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useEditLang } from './useEditLang';
import { useLocalDraft } from './useLocalDraft';
import { useSaveToast } from './useSaveToast';

/** The written lesson of one episode: Markdown in each language, with the site's preview. Saves on its own. */
export function LessonEditor({
  id,
  slug,
  initial,
  onDirtyChange,
}: {
  id: string;
  slug: string;
  initial: { en: string; ar: string };
  onDirtyChange?: (dirty: boolean) => void;
}) {
  const [l, setL] = useState(() => ({ en: lf(initial.en), ar: lf(initial.ar) }));
  const [saved, setSaved] = useState(() => JSON.stringify({ en: lf(initial.en), ar: lf(initial.ar) }));
  const [state, action, pending] = useActionState<ContentSaveState, FormData>(async (prev, fd) => {
    const res = await saveLessonAction(prev, fd);
    if (res.status === 'saved') setSaved(JSON.stringify({ en: String(fd.get('en')), ar: String(fd.get('ar')) }));
    return res;
  }, { status: 'idle' });
  useSaveToast(state);
  const dirty = JSON.stringify(l) !== saved;
  const [lang, setLang] = useEditLang();
  const { banner } = useLocalDraft(`lesson:${id}`, l, JSON.parse(saved) as { en: string; ar: string }, setL);
  useEffect(() => onDirtyChange?.(dirty), [dirty, onDirtyChange]);

  return (
    <form id="lesson-form" action={action} className="space-y-6">
      {banner}
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="en" value={l.en} />
      <input type="hidden" name="ar" value={l.ar} />
      <Tabs value={lang} onValueChange={setLang}>
        <TabsList className="w-full md:w-auto">
          <TabsTrigger value="ar" lang="ar" className="px-6">
            العربي <Mark done={Boolean(l.ar.trim())} />
          </TabsTrigger>
          <TabsTrigger value="en" className="px-6">
            English <Mark done={Boolean(l.en.trim())} />
          </TabsTrigger>
        </TabsList>
        {(['ar', 'en'] as const).map((k) => (
          <TabsContent key={k} value={k} className="mt-4 data-[state=inactive]:hidden" forceMount>
            <MarkdownEditor locale={k} slug={slug} title={slug} other={l[k === 'ar' ? 'en' : 'ar']} value={l[k]} onChange={(v) => setL((x) => ({ ...x, [k]: v }))} />
          </TabsContent>
        ))}
      </Tabs>
      <p className="text-ink-muted text-sm">A language left empty shows the other one on its page.</p>
      <div className="border-line bg-paper/95 sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 flex flex-wrap items-center gap-3 border-t py-3 backdrop-blur md:bottom-0">
        <Button size="lg" disabled={pending || !dirty}>
          {pending ? 'Saving…' : 'Save lesson'}
        </Button>
        <span aria-live="polite" className="text-ink-muted text-sm">
          {dirty ? 'Not saved yet · Ctrl+S' : 'Saved'}
        </span>
      </div>
    </form>
  );
}

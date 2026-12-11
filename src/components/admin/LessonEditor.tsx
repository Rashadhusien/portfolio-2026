'use client';

import { useActionState, useState } from 'react';
import { saveLessonAction, type ContentSaveState } from '@/lib/actions/admin-content';
import { lf } from '@/lib/posts/schema';
import { MarkdownEditor } from './MarkdownEditor';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useSaveToast } from './useSaveToast';

/** The written lesson of one episode: Markdown in each language, with the site's preview. */
export function LessonEditor({ id, slug, initial }: { id: string; slug: string; initial: { en: string; ar: string } }) {
  const [l, setL] = useState(() => ({ en: lf(initial.en), ar: lf(initial.ar) }));
  const [state, action, pending] = useActionState<ContentSaveState, FormData>(saveLessonAction, { status: 'idle' });
  useSaveToast(state);
  return (
    <form action={action} className="mt-6 space-y-6">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="en" value={l.en} />
      <input type="hidden" name="ar" value={l.ar} />
      <Tabs defaultValue="ar">
        <TabsList className="w-full md:w-auto">
          <TabsTrigger value="ar" lang="ar" className="px-6">
            العربي
          </TabsTrigger>
          <TabsTrigger value="en" className="px-6">
            English
          </TabsTrigger>
        </TabsList>
        {(['ar', 'en'] as const).map((k) => (
          <TabsContent key={k} value={k} className="mt-4 data-[state=inactive]:hidden" forceMount>
            <MarkdownEditor locale={k} slug={slug} value={l[k]} onChange={(v) => setL((x) => ({ ...x, [k]: v }))} />
          </TabsContent>
        ))}
      </Tabs>
      <p className="text-ink-muted text-sm">A language left empty shows the other one on its page.</p>
      <div className="border-line bg-paper/95 sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 flex items-center gap-3 border-t py-3 backdrop-blur md:bottom-0">
        <Button size="lg" disabled={pending}>
          {pending ? 'Saving…' : 'Save lesson'}
        </Button>
      </div>
    </form>
  );
}

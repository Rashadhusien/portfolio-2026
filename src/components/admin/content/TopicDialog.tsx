'use client';

import { ArrowDown, ArrowUp, Pencil } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useActionState, useState, useTransition } from 'react';
import { toast } from 'sonner';
import { deleteTopicAction, orderAction, saveTopicAction, type ContentSaveState } from '@/lib/actions/admin-content';
import type { TopicInput } from '@/lib/content/schema';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { useSaveToast } from '../useSaveToast';
import { Field, IssueList, Pair, input, slugify } from './fields';

/**
 * One topic's fields, its place among the topics (up / down: the way to reorder on a phone or with the keyboard),
 * and delete. Opens by itself right after "Add topic" (?edit=1).
 */
export function TopicDialog({
  initial,
  episodes,
  order,
  startOpen,
  deleteError,
}: {
  initial: TopicInput;
  episodes: number;
  order: string[];
  startOpen?: boolean;
  deleteError?: boolean;
}) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(Boolean(startOpen));
  const [t, setT] = useState(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [moving, startMove] = useTransition();
  const [state, action, pending] = useActionState<ContentSaveState, FormData>(async (prev, fd) => {
    const res = await saveTopicAction(prev, fd);
    if (res.status === 'saved') {
      setSaved(String(fd.get('payload')));
      router.refresh();
    }
    return res;
  }, { status: 'idle' });
  useSaveToast(state);
  const dirty = JSON.stringify(t) !== saved;
  const set = <K extends keyof TopicInput>(k: K, v: TopicInput[K]) => setT({ ...t, [k]: v });
  const at = order.indexOf(t.id);

  const move = (by: number) =>
    startMove(async () => {
      const next = [...order];
      [next[at], next[at + by]] = [next[at + by], next[at]];
      const res = await orderAction({ roadmapId: t.roadmapId, ids: next });
      if (res.status === 'error') toast.error(res.message);
      router.refresh();
    });

  const onOpenChange = (next: boolean) => {
    if (!next && dirty && !window.confirm('Close without saving the topic?')) return;
    if (!next) {
      setT(JSON.parse(saved) as TopicInput);
      // Drop ?edit=1 so a reload doesn't open it again.
      if (params.get('edit')) {
        const q = new URLSearchParams(params);
        q.delete('edit');
        q.delete('error');
        router.replace(`${path}?${q}`, { scroll: false });
      }
    }
    setOpen(next);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="lg">
          <Pencil /> Edit topic
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Topic</DialogTitle>
          <DialogDescription>
            Topic {at + 1} of {order.length} · {episodes} episode{episodes === 1 ? '' : 's'}
          </DialogDescription>
        </DialogHeader>
        <form action={action} className="space-y-4">
          <input type="hidden" name="payload" value={JSON.stringify(t)} />
          <Pair label="Title" en={t.titleEn} ar={t.titleAr} onEn={(v) => set('titleEn', v)} onAr={(v) => set('titleAr', v)} max={160} />
          <Field label="Address (slug)" className="max-w-xs">
            <input dir="ltr" className={input} value={t.slug} onChange={(e) => set('slug', slugify(e.target.value))} />
          </Field>
          <Pair label="Short description" long en={t.summaryEn} ar={t.summaryAr} onEn={(v) => set('summaryEn', v)} onAr={(v) => set('summaryAr', v)} max={1000} />
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" disabled={pending || !dirty}>
              {pending ? 'Saving…' : 'Save topic'}
            </Button>
            {dirty && <span className="text-ink-muted text-sm">Not saved yet</span>}
            {state.status === 'error' && <IssueList issues={state.issues} />}
          </div>
        </form>

        <div className="border-line flex flex-wrap items-center gap-2 border-t pt-4">
          <span className="text-ink-muted me-auto text-sm font-semibold">Place</span>
          <Button type="button" variant="outline" size="lg" disabled={moving || at <= 0} onClick={() => move(-1)}>
            <ArrowUp /> Earlier
          </Button>
          <Button type="button" variant="outline" size="lg" disabled={moving || at < 0 || at >= order.length - 1} onClick={() => move(1)}>
            <ArrowDown /> Later
          </Button>
        </div>

        <details className="border-line rounded-xl border p-4" open={deleteError}>
          <summary className="text-red-ink min-h-11 cursor-pointer content-center font-semibold">Delete this topic</summary>
          <form action={deleteTopicAction} className="mt-3 space-y-3">
            <input type="hidden" name="roadmapId" value={t.roadmapId} />
            <input type="hidden" name="nodeId" value={t.id} />
            {episodes > 0 ? (
              <>
                <input type="hidden" name="slug" value={initial.slug} />
                <p className="text-sm">
                  Its {episodes} episode{episodes === 1 ? '' : 's'} and their lessons go too. It can’t be undone. Move the ones you want to keep first, or type{' '}
                  <code dir="ltr">{initial.slug}</code> to confirm.
                </p>
                {deleteError && (
                  <p role="alert" className="text-red-ink text-sm">
                    The address didn’t match.
                  </p>
                )}
                <input name="confirm" dir="ltr" autoComplete="off" aria-label="Type the address to confirm" className={input + ' max-w-xs'} />
              </>
            ) : (
              <p className="text-sm">It has no episodes.</p>
            )}
            <Button variant="destructive" size="lg">
              Delete topic
            </Button>
          </form>
        </details>
      </DialogContent>
    </Dialog>
  );
}

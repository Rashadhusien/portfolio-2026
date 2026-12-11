'use client';

import { Archive, Check, Inbox } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useOptimistic, useTransition } from 'react';
import { toast } from 'sonner';
import { messageStatusAction } from '@/lib/actions/admin-inbox';
import { Button } from './ui/button';

const LABEL: Record<string, string> = { new: 'New', replied: 'Replied', archived: 'Archived' };
const DONE: Record<string, string> = { new: 'Moved back to new.', replied: 'Marked as replied.', archived: 'Archived.' };

/**
 * The message's state and the buttons that change it. The change shows at once; if saving fails
 * it goes back and says why.
 */
export function MessageStatus({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [shown, setShown] = useOptimistic(status);
  const [pending, start] = useTransition();

  const change = (next: string) =>
    start(async () => {
      setShown(next);
      const r = await messageStatusAction(id, next);
      if (!r.ok) toast.error(`${r.message ?? 'It wasn’t saved.'} It’s still ${LABEL[status].toLowerCase()}.`);
      else toast.success(DONE[next]);
      router.refresh();
    });

  const buttons = [
    { s: 'replied', icon: <Check />, label: 'Mark as replied' },
    { s: 'archived', icon: <Archive />, label: 'Archive' },
    { s: 'new', icon: <Inbox />, label: 'Back to new' },
  ].filter((b) => b.s !== shown);

  return (
    <>
      <p className="text-sm sm:col-span-2 lg:basis-full" aria-live="polite">
        Now: <b>{LABEL[shown] ?? shown}</b>
        {pending && <span className="text-ink-muted"> · saving…</span>}
      </p>
      {buttons.map((b) => (
        <Button key={b.s} type="button" variant="outline" size="lg" className="w-full lg:w-auto" onClick={() => change(b.s)}>
          {b.icon} {b.label}
        </Button>
      ))}
    </>
  );
}

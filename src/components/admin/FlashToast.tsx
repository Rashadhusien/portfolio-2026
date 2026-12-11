'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';

/*
 * One way to say how an action went: actions that redirect add ?done= or ?error= to the address,
 * and this turns it into the same toast the forms show ("Saved" or the exact reason), then drops
 * it from the address so a reload doesn't say it again. ?error=confirm stays: its dialog shows it.
 */

const DONE: Record<string, string | ((q: URLSearchParams, path: string) => string)> = {
  deleted: (_q, path) => (path.startsWith('/admin/trash') ? 'Deleted for good.' : 'Moved to the trash.'),
  imported: (q) => `${Number(q.get('n')) || 0} posts copied in. You can edit them now.`,
  removed: (_q, path) => (path.startsWith('/admin/security') ? 'Passkey removed.' : 'Removed. The board updates within seconds.'),
  'topic-deleted': 'Topic deleted.',
  'episode-deleted': 'Episode moved to the trash.',
  new: 'Moved back to new.',
  replied: 'Marked as replied.',
  archived: 'Archived.',
};

const ERROR: Record<string, string> = {
  busy: 'Too many changes. Wait a few minutes.',
  files: 'The post files couldn’t be read on the server, so nothing was copied.',
  delete: 'Deleting failed. Try again.',
};

export function FlashToast() {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const seen = useRef('');

  useEffect(() => {
    if (params.get('trashed')) return; // TrashUndo shows that one, with Undo.
    const done = params.get('done');
    const error = params.get('error');
    const d = done ? DONE[done] : undefined;
    const e = error ? ERROR[error] : undefined;
    if (!d && !e) return;
    const key = `${path}?${params}`;
    if (seen.current === key) return;
    seen.current = key;
    if (d) toast.success(typeof d === 'function' ? d(params, path) : d);
    if (e) toast.error(e);
    const q = new URLSearchParams(params);
    if (d) q.delete('done');
    if (e) q.delete('error');
    q.delete('n');
    router.replace(q.size ? `${path}?${q}` : path, { scroll: false });
  }, [params, path, router]);

  return null;
}

'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { restoreAction } from '@/lib/actions/admin-trash';

/**
 * After a delete, the page opens with ?trashed=<id>: this shows "Moved to the trash" with an Undo
 * button, then drops the id from the address so a reload doesn't show it again.
 */
export function TrashUndo() {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const id = params.get('trashed');
  const shown = useRef<string | null>(null);

  useEffect(() => {
    if (!id || shown.current === id) return;
    shown.current = id;
    const q = new URLSearchParams(params);
    q.delete('trashed');
    q.delete('done');
    router.replace(q.size ? `${path}?${q}` : path, { scroll: false });
    toast('Moved to the trash', {
      description: 'It stays there for 30 days.',
      duration: 10_000,
      action: {
        label: 'Undo',
        onClick: async () => {
          const r = await restoreAction(id);
          if (!r.ok) return void toast.error(r.message);
          toast.success(r.message);
          router.push(r.href);
          router.refresh();
        },
      },
    });
  }, [id, params, path, router]);

  return null;
}

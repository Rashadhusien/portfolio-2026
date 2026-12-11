'use client';

import { RotateCcw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';
import { restoreAction } from '@/lib/actions/admin-trash';
import { Button } from './ui/button';

export function RestoreButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await restoreAction(id);
          if (r.ok) toast.success(r.message);
          else toast.error(r.message);
          router.refresh();
        })
      }
    >
      <RotateCcw /> {pending ? 'Restoring…' : 'Restore'}
    </Button>
  );
}

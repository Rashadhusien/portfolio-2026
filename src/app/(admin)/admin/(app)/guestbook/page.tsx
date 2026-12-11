import type { Metadata } from 'next';
import { Trash2 } from 'lucide-react';
import { ConfirmForm } from '@/components/admin/ConfirmForm';
import { Button } from '@/components/admin/ui/button';
import { when } from '@/components/admin/when';
import { removeCellAction } from '@/lib/actions/admin-guestbook';
import { requireAdmin } from '@/lib/auth/dal';
import { COLS, ROWS } from '@/lib/guestbook';
import { hasGuestbookStore, readCells } from '@/lib/guestbook-store';
import { NotebookPen } from 'lucide-react';
import { EmptyState } from '@/components/admin/EmptyState';

export const metadata: Metadata = { title: 'Guestbook' };

export default async function GuestbookAdminPage({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  await requireAdmin();
  const { done } = await searchParams;
  const ready = hasGuestbookStore();
  const cells = ready ? await readCells().catch(() => null) : null;

  return (
    <>
      <h1 className="font-display text-3xl font-semibold md:text-4xl">Guestbook</h1>
      <p className="text-ink-muted mt-2">
        Names on the board{cells ? ` · ${cells.length} of ${COLS * ROWS} cells` : ''}. Remove anything that shouldn’t be there.
      </p>
      {done === 'removed' && (
        <p role="status" className="bg-teal-soft text-teal-ink mt-4 rounded-lg px-3 py-2 text-sm">
          Removed. The board updates within seconds.
        </p>
      )}
      {!cells ? (
        <p className="border-line text-ink-muted mt-6 rounded-2xl border border-dashed p-6 text-center">
          {ready ? 'Couldn’t read the board. Try again.' : 'The guestbook store (Upstash) isn’t set up here.'}
        </p>
      ) : cells.length === 0 ? (
        <EmptyState icon={NotebookPen} title="No names yet">Names visitors leave on the guestbook board show up here.</EmptyState>
      ) : (
        <ul className="divide-line border-line mt-6 divide-y rounded-2xl border">
          {cells.map((c) => (
            <li key={`${c.x},${c.y}`} className="flex items-center gap-3 px-4 py-2">
              <div className="min-w-0 flex-1">
                <p dir="auto" className="truncate font-semibold">
                  {c.name}
                </p>
                <p className="text-ink-muted text-xs">
                  {when(c.at)} · cell {c.x},{c.y}
                </p>
              </div>
              <ConfirmForm
                action={removeCellAction}
                fields={{ x: c.x, y: c.y, name: c.name }}
                title={`Remove “${c.name}”?`}
                description="The name goes from the board. The visitor can add a new one tomorrow."
                confirm="Remove"
                trigger={
                  <Button variant="outline" size="icon" aria-label={`Remove ${c.name}`}>
                    <Trash2 />
                  </Button>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

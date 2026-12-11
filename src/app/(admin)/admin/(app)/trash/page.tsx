import { Trash2 } from 'lucide-react';
import type { Metadata } from 'next';
import { EmptyState } from '@/components/admin/EmptyState';
import { PageHeader } from '@/components/admin/PageHeader';
import { RestoreButton } from '@/components/admin/RestoreButton';
import { Button } from '@/components/admin/ui/button';
import { getDb } from '@/db';
import { deleteForeverAction } from '@/lib/actions/admin-trash';
import { requireAdmin } from '@/lib/auth/dal';
import { listTrash, purgeTrash, TRASH_DAYS } from '@/lib/trash/repo';

export const metadata: Metadata = { title: 'Trash' };

const KIND: Record<string, string> = { post: 'Post', episode: 'Episode', message: 'Message', project: 'Project' };
const DAY = 24 * 3600 * 1000;

export default async function TrashPage() {
  await requireAdmin();
  const db = getDb();
  await purgeTrash(db).catch(() => 0);
  const items = await listTrash(db);
  const now = new Date().getTime();

  return (
    <>
      <PageHeader title="Trash" description={`Deleted posts, episodes, messages and projects stay here ${TRASH_DAYS} days, then go for good.`} />
      {items.length === 0 ? (
        <EmptyState icon={Trash2} title="The trash is empty">
          When you delete something, it waits here {TRASH_DAYS} days in case you want it back.
        </EmptyState>
      ) : (
        <ul className="mt-6 space-y-2">
          {items.map((t) => {
            const left = Math.max(0, TRASH_DAYS - Math.floor((now - t.deletedAt.getTime()) / DAY));
            return (
              <li key={t.id} className="border-line bg-paper-raised flex flex-wrap items-center gap-3 rounded-2xl border p-3">
                <div className="min-w-0 flex-1">
                  <p className="text-ink-muted text-xs font-semibold tracking-wide uppercase">{KIND[t.kind] ?? t.kind}</p>
                  <p dir="auto" className="truncate text-start font-semibold">
                    {t.title || t.itemId}
                  </p>
                  <p className="text-ink-muted text-xs">
                    Deleted <time dateTime={t.deletedAt.toISOString()}>{t.deletedAt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</time> ·{' '}
                    {left === 0 ? 'goes today' : `${left} day${left === 1 ? '' : 's'} left`}
                  </p>
                </div>
                <div className="flex gap-2">
                  <RestoreButton id={t.id} />
                  <form action={deleteForeverAction}>
                    <input type="hidden" name="id" value={t.id} />
                    <Button variant="ghost" size="lg" className="text-red-ink" aria-label={`Delete ${t.title || t.itemId} for good`}>
                      Delete for good
                    </Button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

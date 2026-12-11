import type { Metadata } from 'next';
import { desc, eq } from 'drizzle-orm';
import { AddPasskey } from '@/components/admin/AddPasskey';
import { AdminShell } from '@/components/admin/AdminShell';
import { ConfirmForm } from '@/components/admin/ConfirmForm';
import { Button } from '@/components/admin/ui/button';
import { when } from '@/components/admin/when';
import { getDb } from '@/db';
import { passkey } from '@/db/schema';
import { deletePasskeyAction } from '@/lib/actions/admin-security';
import { requireAdmin } from '@/lib/auth/dal';

export const metadata: Metadata = { title: 'Security' };

export default async function SecurityPage({ searchParams }: { searchParams: Promise<{ done?: string; error?: string }> }) {
  const admin = await requireAdmin();
  const { done, error } = await searchParams;
  const keys = await getDb()
    .select({ id: passkey.id, name: passkey.name, createdAt: passkey.createdAt, deviceType: passkey.deviceType, backedUp: passkey.backedUp })
    .from(passkey)
    .where(eq(passkey.userId, admin.userId))
    .orderBy(desc(passkey.createdAt));

  return (
    <AdminShell admin={admin} active="/admin/security">
      <h1 className="font-display text-3xl font-semibold md:text-4xl">Security</h1>
      <p className="mt-2 text-ink-muted">Sign-in is GitHub, then a passkey. Without a passkey, GitHub alone opens the dashboard.</p>
      {done === 'removed' && <p role="status" className="mt-4 rounded-lg bg-teal-soft px-3 py-2 text-sm text-ink">Passkey removed.</p>}
      {error === 'busy' && <p role="alert" className="mt-4 rounded-lg bg-red-soft px-3 py-2 text-sm text-red-ink">Too many changes. Wait a few minutes.</p>}

      <section className="mt-6 rounded-2xl border border-line bg-paper-raised p-5">
        <h2 className="font-semibold">
          Passkeys <span className={`ms-2 rounded-full px-2 py-0.5 font-mono text-xs ${keys.length ? 'bg-teal-soft text-ink' : 'bg-mustard-soft text-ink'}`}>{keys.length ? 'second step on' : 'off'}</span>
        </h2>
        <p className="mt-1 text-sm text-ink-muted">A passkey lives on your phone or laptop (Face ID, fingerprint or the screen lock). Add two, so losing one device doesn’t lock you out.</p>
        {keys.length > 0 && (
          <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
            {keys.map((k) => (
              <li key={k.id} className="flex items-center justify-between gap-3 px-4 py-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{k.name || 'Passkey'}</p>
                  <p className="text-xs text-ink-muted">
                    {k.createdAt ? `Added ${when(k.createdAt)}` : 'Added'} · {k.backedUp ? 'synced' : 'this device only'}
                  </p>
                </div>
                <ConfirmForm
                  action={deletePasskeyAction}
                  fields={{ id: k.id }}
                  trigger={
                    <Button variant="outline" size="lg" className="shrink-0">
                      Remove
                    </Button>
                  }
                  title="Remove this passkey?"
                  description={keys.length === 1 ? 'It’s your only one: sign-in goes back to GitHub alone.' : 'You can still sign in with your other passkeys.'}
                  confirm="Remove"
                />
              </li>
            ))}
          </ul>
        )}
        <AddPasskey first={keys.length === 0} />
      </section>
    </AdminShell>
  );
}

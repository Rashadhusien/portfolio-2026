import Link from 'next/link';
import { desc } from 'drizzle-orm';
import { AdminShell } from '@/components/admin/AdminShell';
import { getDb } from '@/db';
import { auditLog } from '@/db/schema';
import { requireAdmin } from '@/lib/auth/dal';

export default async function AdminHome() {
  const admin = await requireAdmin();
  const recent = await getDb().select().from(auditLog).orderBy(desc(auditLog.at)).limit(8);

  return (
    <AdminShell admin={admin} active="/admin">
      <h1 className="font-display text-3xl font-semibold md:text-4xl">Hi {admin.name.split(' ')[0]}</h1>
      <p className="mt-2 text-ink-muted">What the site says, from one place.</p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Link
          href="/admin/settings"
          className="block rounded-2xl border border-line bg-paper-raised p-5 mouse:hover:border-red"
        >
          <h2 className="font-semibold">Settings →</h2>
          <p className="mt-1 text-sm text-ink-muted">Available for work, the “Currently” card and the /now page.</p>
        </Link>
        <div className="rounded-2xl border border-dashed border-line p-5 text-ink-muted">
          <h2 className="font-semibold">Content · soon</h2>
          <p className="mt-1 text-sm">Roadmaps, series and episodes (Phase 28).</p>
        </div>
      </div>

      <h2 className="mt-10 text-sm font-semibold tracking-wide text-ink-muted uppercase">Recent changes</h2>
      {recent.length === 0 ? (
        <p className="mt-3 text-sm">Nothing yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
          {recent.map((r) => (
            <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3 text-sm">
              <span>
                <b className="font-semibold">{r.action}</b> {r.entity}
              </span>
              <time dateTime={r.at.toISOString()} className="text-ink-muted">
                {r.at.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' })}
              </time>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}

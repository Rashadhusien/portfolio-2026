import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Archive, Check, Inbox, Mail, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ConfirmForm } from '@/components/admin/ConfirmForm';
import { Button } from '@/components/admin/ui/button';
import { when } from '@/components/admin/when';
import { getDb } from '@/db';
import { deleteMessageAction, setMessageStatusAction } from '@/lib/actions/admin-inbox';
import { requireAdmin } from '@/lib/auth/dal';
import { getMessage } from '@/lib/inbox/repo';

export const metadata: Metadata = { title: 'Message' };

const DONE = { new: 'Moved back to new.', replied: 'Marked as replied.', archived: 'Archived.' } as Record<string, string>;

function StatusButton({ id, status, children }: { id: string; status: string; children: React.ReactNode }) {
  return (
    <form action={setMessageStatusAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <Button variant="outline" size="lg" className="w-full">
        {children}
      </Button>
    </form>
  );
}

export default async function MessagePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ done?: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const { done } = await searchParams;
  const m = await getMessage(getDb(), id);
  if (!m) notFound();

  const subject = encodeURIComponent(`Re: ${m.kind || 'your message'}`);
  const details = [
    ['Email', m.email],
    ['Needs', m.kind || '—'],
    ['Budget', m.budget || '—'],
    ['Timeline', m.timeline || '—'],
    ['Language', m.locale === 'ar' ? 'Arabic' : 'English'],
    ['Sent', when(m.createdAt)],
  ];

  return (
    <AdminShell admin={admin} active="/admin/inbox">
      <Link href={`/admin/inbox?s=${m.status}`} className="text-ink-muted inline-flex min-h-11 items-center text-sm font-semibold mouse:hover:text-ink">
        ← Inbox
      </Link>
      <h1 dir="auto" className="font-display text-start text-3xl font-semibold break-words md:text-4xl">
        {m.name}
      </h1>
      {done && DONE[done] && (
        <p role="status" className="bg-teal-soft text-teal-ink mt-3 rounded-lg px-3 py-2 text-sm">
          {DONE[done]}
        </p>
      )}

      <dl className="border-line mt-6 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-2xl border p-4 text-sm">
        {details.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-ink-muted">{k}</dt>
            <dd className="min-w-0 break-words">{v}</dd>
          </div>
        ))}
      </dl>

      <p dir="auto" className="bg-paper-raised border-line mt-4 rounded-2xl border p-4 leading-relaxed whitespace-pre-wrap">
        {m.body}
      </p>

      <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap">
        <Button asChild size="lg">
          <a href={`mailto:${m.email}?subject=${subject}`}>
            <Mail /> Reply by email
          </a>
        </Button>
        {m.status !== 'replied' && (
          <StatusButton id={m.id} status="replied">
            <Check /> Mark as replied
          </StatusButton>
        )}
        {m.status !== 'archived' && (
          <StatusButton id={m.id} status="archived">
            <Archive /> Archive
          </StatusButton>
        )}
        {m.status !== 'new' && (
          <StatusButton id={m.id} status="new">
            <Inbox /> Back to new
          </StatusButton>
        )}
        <ConfirmForm
          action={deleteMessageAction}
          fields={{ id: m.id }}
          title="Delete this message?"
          description="It goes from the dashboard for good. The copy in your email stays."
          trigger={
            <Button variant="outline" size="lg" className="text-red-ink">
              <Trash2 /> Delete
            </Button>
          }
        />
      </div>
    </AdminShell>
  );
}

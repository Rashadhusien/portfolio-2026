import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminShell } from '@/components/admin/AdminShell';
import { FaqEditor } from '@/components/admin/FaqEditor';
import { getDb } from '@/db';
import { requireAdmin } from '@/lib/auth/dal';
import { defaultFaq } from '@/lib/faq-settings/defaults';
import { readFaq } from '@/lib/faq-settings/repo';

export const metadata: Metadata = { title: 'Chat' };

const chip =
  'flex min-h-11 shrink-0 items-center rounded-full border border-line px-4 text-sm font-semibold aria-[current=page]:border-red aria-[current=page]:text-red-ink mouse:hover:border-red';

export default async function ChatAdminPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const admin = await requireAdmin();
  const locale = (await searchParams).lang === 'ar' ? 'ar' : 'en';
  // Straight from the database, so the form shows what was last saved.
  const saved = (await readFaq(getDb())) ?? defaultFaq;

  return (
    <AdminShell admin={admin} active="/admin/chat">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold md:text-4xl">Chat</h1>
          <p className="text-ink-muted mt-2">The questions the chat button answers. No AI: it matches keywords.</p>
        </div>
        <nav aria-label="Language" className="flex gap-2">
          <Link href="/admin/chat?lang=en" aria-current={locale === 'en' ? 'page' : undefined} className={chip}>
            English
          </Link>
          <Link href="/admin/chat?lang=ar" aria-current={locale === 'ar' ? 'page' : undefined} className={chip} lang="ar">
            العربي
          </Link>
        </nav>
      </div>
      <FaqEditor key={locale} locale={locale} initial={saved[locale]} />
    </AdminShell>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { Button } from '@/components/admin/ui/button';
import { getDb } from '@/db';
import { importFilePostsAction } from '@/lib/actions/admin-blog';
import { requireAdmin } from '@/lib/auth/dal';
import { formatDate } from '@/lib/blog';
import { filePosts } from '@/lib/posts/files';
import { listPosts } from '@/lib/posts/repo';
import { isLive, type BlogPost } from '@/lib/posts/schema';

export const metadata: Metadata = { title: 'Blog' };

function Status({ p }: { p: BlogPost }) {
  const [label, cls] =
    p.status === 'draft'
      ? ['Draft', 'bg-ink/10 text-ink']
      : isLive(p)
        ? ['Live', 'bg-teal-soft text-teal-ink']
        : ['Planned', 'bg-mustard/30 text-ink'];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{label}</span>;
}

export default async function BlogAdminPage({ searchParams }: { searchParams: Promise<{ done?: string; n?: string; error?: string }> }) {
  const admin = await requireAdmin();
  const q = await searchParams;
  const list = await listPosts(getDb());
  const files = filePosts();

  return (
    <AdminShell admin={admin} active="/admin/blog">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold md:text-4xl">Blog</h1>
          <p className="text-ink-muted mt-2">Posts in English and Arabic, written in Markdown.</p>
        </div>
        <Button asChild size="lg">
          <Link href="/admin/blog/new">
            <Plus /> New post
          </Link>
        </Button>
      </div>
      {q.done === 'deleted' && (
        <p role="status" className="bg-teal-soft text-teal-ink mt-4 rounded-lg px-3 py-2 text-sm">
          Post deleted.
        </p>
      )}
      {q.error && (
        <p role="alert" className="bg-red-soft text-red-ink mt-4 rounded-lg px-3 py-2 text-sm">
          {q.error === 'files' ? 'The post files couldn’t be read on the server, so nothing was copied.' : 'Too many changes. Wait a few minutes.'}
        </p>
      )}
      {q.done === 'imported' && (
        <p role="status" className="bg-teal-soft text-teal-ink mt-4 rounded-lg px-3 py-2 text-sm">
          {Number(q.n) || 0} posts copied in. You can edit them now.
        </p>
      )}

      {list.length === 0 && (
        <form action={importFilePostsAction} className="border-line mt-6 rounded-2xl border border-dashed p-5">
          <h2 className="font-semibold">The posts on the site are still in the code</h2>
          <p className="text-ink-muted mt-1 text-sm">
            Copy the {files.length} posts in, to edit them here. The site keeps showing the same posts while they move. The first post you write
            here also replaces them, so copy them first.
          </p>
          <Button size="lg" variant="outline" className="mt-4">
            Copy {files.length} posts in
          </Button>
        </form>
      )}

      {list.length > 0 && (
        <ul className="mt-6 space-y-2">
          {list.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/blog/${p.id}`} className="border-line bg-paper-raised block rounded-2xl border p-4 mouse:hover:border-red">
                <div className="flex flex-wrap items-center gap-2">
                  <Status p={p} />
                  <span className="text-ink-muted text-xs">{formatDate(p.date, 'en')}</span>
                </div>
                <p className="mt-2 font-semibold">{p.title.en || <span className="text-ink-muted">No English title</span>}</p>
                <p dir="rtl" lang="ar" className="text-ink-muted text-sm">
                  {p.title.ar || '—'}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}

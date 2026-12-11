import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink, Trash2 } from 'lucide-react';
import { BlogEditor } from '@/components/admin/BlogEditor';
import { ConfirmForm } from '@/components/admin/ConfirmForm';
import { Button } from '@/components/admin/ui/button';
import { getDb } from '@/db';
import { deletePostAction } from '@/lib/actions/admin-blog';
import { requireAdmin } from '@/lib/auth/dal';
import { getPostById } from '@/lib/posts/repo';
import type { PostInput } from '@/lib/posts/schema';
import { PageCrumbs } from '@/components/admin/frame/crumbs';

export const metadata: Metadata = { title: 'Post' };

const blank = (): PostInput => ({
  slug: '',
  date: new Date().toISOString().slice(0, 10),
  tags: [],
  status: 'draft',
  publishAt: null,
  title: { en: '', ar: '' },
  description: { en: '', ar: '' },
  body: { en: '', ar: '' },
});

export default async function PostEditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { saved } = await searchParams;
  const isNew = id === 'new';
  const post = isNew ? null : await getPostById(getDb(), id);
  if (!isNew && !post) notFound();
  const initial: PostInput = post
    ? { slug: post.slug, date: post.date, tags: post.tags, status: post.status, publishAt: post.publishAt, title: post.title, description: post.description, body: post.body }
    : blank();

  return (
    <>
      <PageCrumbs items={[{ label: isNew ? 'New post' : post?.title.en || post?.title.ar || 'Post' }]} />
      <Link href="/admin/blog" className="text-ink-muted inline-flex min-h-11 items-center text-sm font-semibold mouse:hover:text-ink">
        ← Blog
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="font-display min-w-0 text-3xl font-semibold break-words md:text-4xl">{isNew ? 'New post' : post?.title.en || 'Untitled'}</h1>
        {post && (
          <div className="flex gap-2">
            <Button asChild variant="outline" size="lg">
              <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer">
                <ExternalLink /> Open
              </a>
            </Button>
            <ConfirmForm
              action={deletePostAction}
              fields={{ id: post.id }}
              title="Delete this post?"
              description="It leaves the site in both languages and waits in the trash for 30 days, in case you want it back."
              trigger={
                <Button variant="outline" size="icon" className="text-red-ink" aria-label="Delete post">
                  <Trash2 />
                </Button>
              }
            />
          </div>
        )}
      </div>
      <BlogEditor key={post?.updatedAt ?? 'new'} id={post?.id ?? ''} initial={initial} justSaved={saved === '1'} />
    </>
  );
}

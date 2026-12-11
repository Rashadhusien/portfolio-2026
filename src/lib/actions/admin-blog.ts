'use server';

import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { getDb } from '@/db';
import { assertAdmin } from '@/lib/auth/dal';
import { renderMarkdown } from '@/lib/markdown/render';
import { filePosts } from '@/lib/posts/files';
import { importPosts, savePost } from '@/lib/posts/repo';
import { purgeTrash, trashPost } from '@/lib/trash/repo';
import { MAX_BODY, POSTS_TAG, postInput } from '@/lib/posts/schema';
import { isRateLimited } from '@/lib/ratelimit';
import type { SaveState } from './admin-settings';

const issues = (e: { issues: { path: PropertyKey[]; message: string }[] }) =>
  e.issues.map((i) => ({ path: i.path.map(String).join('.'), message: i.message }));

/** Saves a post (new when `id` is empty). */
export async function savePostAction(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) return { status: 'error', message: 'Your session ended. Sign in again.' };
  if (await isRateLimited('adminWrite', admin.userId)) return { status: 'error', message: 'Too many saves. Wait a few minutes.' };

  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get('payload') ?? '').slice(0, 2 * MAX_BODY + 20_000));
  } catch {
    return { status: 'error', message: 'The form could not be read.' };
  }
  const parsed = postInput.safeParse(raw);
  if (!parsed.success) return { status: 'error', message: parsed.error.issues[0]?.message ?? 'Some fields need fixing.', issues: issues(parsed.error) };

  const id = String(formData.get('id') ?? '') || null;
  let result;
  try {
    result = await savePost(getDb(), id, parsed.data, admin.userId);
  } catch (e) {
    console.error('[admin] post save failed', e);
    return { status: 'error', message: 'Saving failed. Try again.' };
  }
  if (!result.ok) {
    return result.reason === 'slug'
      ? { status: 'error', message: 'Another post has this address.', issues: [{ path: 'slug', message: 'Pick another address.' }] }
      : { status: 'error', message: 'This post was deleted. Reload the page.' };
  }
  updateTag(POSTS_TAG);
  if (!id) redirect(`/admin/blog/${result.id}?saved=1`);
  return { status: 'saved', at: Date.now() };
}

export async function deletePostAction(formData: FormData) {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) redirect('/admin/login');
  if (await isRateLimited('adminWrite', admin.userId)) redirect('/admin/blog?error=busy');
  const db = getDb();
  const t = await trashPost(db, String(formData.get('id') ?? ''), admin.userId);
  await purgeTrash(db).catch(() => 0);
  updateTag(POSTS_TAG);
  redirect(`/admin/blog?done=deleted${t ? `&trashed=${t}` : ''}`);
}

/** Copies the posts written in the code into the database, so they can be edited here. */
export async function importFilePostsAction() {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) redirect('/admin/login');
  if (await isRateLimited('adminWrite', admin.userId)) redirect('/admin/blog?error=busy');
  // A post that doesn't pass (e.g. its file is missing on the server) stops the import with a message.
  const parsed = filePosts().map((p) => postInput.safeParse({ ...p, id: undefined, updatedAt: undefined }));
  if (parsed.some((p) => !p.success)) {
    console.error('[admin] file posts did not pass', parsed.flatMap((p) => (p.success ? [] : p.error.issues.map((i) => i.path.join('.')))));
    redirect('/admin/blog?error=files');
  }
  const list = parsed.map((p) => p.data!);
  const added = await importPosts(getDb(), list, admin.userId);
  updateTag(POSTS_TAG);
  redirect(`/admin/blog?done=imported&n=${added}`);
}

/** The editor's preview: the same renderer as the site. */
export async function previewMarkdownAction(markdown: string): Promise<ReactNode> {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) return null;
  if (await isRateLimited('adminPreview', admin.userId)) return null;
  return renderMarkdown(String(markdown).slice(0, MAX_BODY));
}

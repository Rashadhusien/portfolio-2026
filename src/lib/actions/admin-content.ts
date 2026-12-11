'use server';

import { randomUUID } from 'node:crypto';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { getDb } from '@/db';
import { assertAdmin } from '@/lib/auth/dal';
import { deleteRoadmap, saveLesson, saveRoadmap } from '@/lib/content/repo';
import { lf, MAX_BODY } from '@/lib/posts/schema';
import { CONTENT_TAG, roadmapInput } from '@/lib/content/schema';
import { isRateLimited } from '@/lib/ratelimit';

export type ContentSaveState =
  | { status: 'idle' }
  | { status: 'saved'; at: number }
  | { status: 'error'; message: string; issues?: { path: string; message: string }[] };

/** Saves one roadmap with all its topics and episodes. */
export async function saveRoadmapAction(_prev: ContentSaveState, formData: FormData): Promise<ContentSaveState> {
  let admin;
  try {
    admin = await assertAdmin();
  } catch {
    return { status: 'error', message: 'Your session ended. Sign in again.' };
  }
  if (await isRateLimited('adminWrite', admin.userId)) return { status: 'error', message: 'Too many saves. Wait a few minutes.' };

  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get('payload') ?? '').slice(0, 500_000));
  } catch {
    return { status: 'error', message: 'The form could not be read.' };
  }
  const parsed = roadmapInput.safeParse(raw);
  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Some fields need fixing.',
      issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    };
  }
  try {
    await saveRoadmap(getDb(), parsed.data, admin.userId);
  } catch (e) {
    console.error('[admin] roadmap save failed', e);
    const dup = String(e).includes('unique') || String(e).includes('duplicate');
    return { status: 'error', message: dup ? 'That address (slug) is already used by another roadmap.' : 'Saving failed. Try again.' };
  }
  updateTag(CONTENT_TAG);
  return { status: 'saved', at: Date.now() };
}

/** Makes an empty, hidden roadmap and opens it. */
export async function createRoadmapAction(): Promise<void> {
  const admin = await assertAdmin();
  const id = randomUUID();
  await saveRoadmap(
    getDb(),
    roadmapInput.parse({
      id, slug: `roadmap-${id.slice(0, 6)}`, kind: 'series', color: 'teal', titleEn: 'New roadmap', titleAr: '',
      summaryEn: '', summaryAr: '', playlistUrl: null, visible: false, position: 50, nodes: [],
    }),
    admin.userId,
  );
  redirect(`/admin/content/${id}`);
}

/** Deletes a roadmap with its topics and episodes. The form asks to type the slug first. */
export async function deleteRoadmapAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const id = String(formData.get('id') ?? '');
  const slug = String(formData.get('slug') ?? '');
  if (String(formData.get('confirm') ?? '').trim() !== slug) redirect(`/admin/content/${id}?error=confirm`);
  await deleteRoadmap(getDb(), id, admin.userId);
  updateTag(CONTENT_TAG);
  redirect('/admin/content');
}

/** Saves the written lesson of one episode (Markdown, both languages). */
export async function saveLessonAction(_prev: ContentSaveState, formData: FormData): Promise<ContentSaveState> {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) return { status: 'error', message: 'Your session ended. Sign in again.' };
  if (await isRateLimited('adminWrite', admin.userId)) return { status: 'error', message: 'Too many saves. Wait a few minutes.' };
  const text = (k: string) => lf(String(formData.get(k) ?? '')).trim();
  const lesson = { en: text('en'), ar: text('ar') };
  if (lesson.en.length > MAX_BODY || lesson.ar.length > MAX_BODY) return { status: 'error', message: 'The lesson is too long.' };
  const id = String(formData.get('id') ?? '');
  try {
    if (!(await saveLesson(getDb(), id, lesson, admin.userId))) return { status: 'error', message: 'This episode was deleted. Reload the page.' };
  } catch (e) {
    console.error('[admin] lesson save failed', e);
    return { status: 'error', message: 'Saving failed. Try again.' };
  }
  updateTag(CONTENT_TAG);
  return { status: 'saved', at: Date.now() };
}

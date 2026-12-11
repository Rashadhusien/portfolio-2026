'use server';

import { randomUUID } from 'node:crypto';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import type { z } from 'zod';
import { getDb } from '@/db';
import { assertAdmin } from '@/lib/auth/dal';
import { bulkEpisodes, createEpisode, createTopic, deleteTopic, orderEpisodes, orderTopics, saveEpisode, saveRoadmapMeta, saveTopic } from '@/lib/content/edit';
import { deleteRoadmap, saveLesson, saveRoadmap } from '@/lib/content/repo';
import { purgeTrash, trashEpisode } from '@/lib/trash/repo';
import { lf, MAX_BODY } from '@/lib/posts/schema';
import { bulkInput, CONTENT_TAG, contentId, episodeEdit, orderInput, roadmapInput, roadmapMetaInput, topicInput } from '@/lib/content/schema';
import { isRateLimited } from '@/lib/ratelimit';

export type ContentSaveState =
  | { status: 'idle' }
  | { status: 'saved'; at: number }
  | { status: 'error'; message: string; issues?: { path: string; message: string }[] };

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

/* ---------- Phase 34: one piece at a time ---------- */

type Issues = { path: string; message: string }[];
const issues = (e: z.ZodError): Issues => e.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
const isDup = (e: unknown) => /unique|duplicate/i.test(String(e)) || /unique|duplicate/i.test(String((e as { cause?: unknown })?.cause));

/** The JSON a form sends in its hidden "payload" field (null when it can't be read). */
function payload(formData: FormData): unknown {
  try {
    return JSON.parse(String(formData.get('payload') ?? '').slice(0, 200_000));
  } catch {
    return null;
  }
}

/** The roadmap's own fields: titles, summary, address, kind, colour, order, playlist, shown or not. */
export async function saveRoadmapMetaAction(_prev: ContentSaveState, formData: FormData): Promise<ContentSaveState> {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) return { status: 'error', message: 'Your session ended. Sign in again.' };
  if (await isRateLimited('adminWrite', admin.userId)) return { status: 'error', message: 'Too many saves. Wait a few minutes.' };
  const parsed = roadmapMetaInput.safeParse(payload(formData));
  if (!parsed.success) return { status: 'error', message: 'Some fields need fixing.', issues: issues(parsed.error) };
  try {
    if (!(await saveRoadmapMeta(getDb(), parsed.data, admin.userId))) return { status: 'error', message: 'This roadmap was deleted. Reload the page.' };
  } catch (e) {
    console.error('[admin] roadmap settings failed', e);
    return { status: 'error', message: isDup(e) ? 'Another roadmap already uses that address (slug).' : 'Saving failed. Try again.' };
  }
  updateTag(CONTENT_TAG);
  return { status: 'saved', at: Date.now() };
}

/** Adds an empty topic at the end and opens it. */
export async function createTopicAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const roadmapId = contentId.parse(formData.get('roadmapId'));
  if (await isRateLimited('adminWrite', admin.userId)) redirect(`/admin/content/${roadmapId}?error=busy`);
  const id = await createTopic(getDb(), roadmapId, admin.userId);
  updateTag(CONTENT_TAG);
  redirect(`/admin/content/${roadmapId}?topic=${id}&edit=1`);
}

export async function saveTopicAction(_prev: ContentSaveState, formData: FormData): Promise<ContentSaveState> {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) return { status: 'error', message: 'Your session ended. Sign in again.' };
  if (await isRateLimited('adminWrite', admin.userId)) return { status: 'error', message: 'Too many saves. Wait a few minutes.' };
  const parsed = topicInput.safeParse(payload(formData));
  if (!parsed.success) return { status: 'error', message: 'Some fields need fixing.', issues: issues(parsed.error) };
  try {
    if (!(await saveTopic(getDb(), parsed.data, admin.userId))) return { status: 'error', message: 'This topic was deleted. Reload the page.' };
  } catch (e) {
    console.error('[admin] topic save failed', e);
    return { status: 'error', message: isDup(e) ? 'Another topic in this roadmap uses that address (slug).' : 'Saving failed. Try again.' };
  }
  updateTag(CONTENT_TAG);
  return { status: 'saved', at: Date.now() };
}

/** Deletes a topic and its episodes. A topic with episodes asks to type its address first. */
export async function deleteTopicAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const roadmapId = contentId.parse(formData.get('roadmapId'));
  const nodeId = contentId.parse(formData.get('nodeId'));
  const needs = String(formData.get('slug') ?? '');
  if (needs && String(formData.get('confirm') ?? '').trim() !== needs) redirect(`/admin/content/${roadmapId}?topic=${nodeId}&edit=1&error=confirm`);
  await deleteTopic(getDb(), roadmapId, nodeId, admin.userId);
  updateTag(CONTENT_TAG);
  redirect(`/admin/content/${roadmapId}?done=topic-deleted`);
}

/** A new order of topics (nodeId empty) or of one topic's episodes. Called from the lists, not a form. */
export async function orderAction(input: { roadmapId: string; nodeId?: string; ids: string[] }): Promise<ContentSaveState> {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) return { status: 'error', message: 'Your session ended. Sign in again.' };
  if (await isRateLimited('adminWrite', admin.userId)) return { status: 'error', message: 'Too many saves. Wait a few minutes.' };
  const parsed = orderInput.safeParse(input);
  if (!parsed.success) return { status: 'error', message: 'The new order could not be read.' };
  const { roadmapId, nodeId, ids } = parsed.data;
  try {
    if (nodeId) await orderEpisodes(getDb(), roadmapId, nodeId, ids, admin.userId);
    else await orderTopics(getDb(), roadmapId, ids, admin.userId);
  } catch (e) {
    console.error('[admin] reorder failed', e);
    return { status: 'error', message: 'The order wasn’t saved. Try again.' };
  }
  updateTag(CONTENT_TAG);
  return { status: 'saved', at: Date.now() };
}

/** Adds a planned episode at the end of a topic and opens it. */
export async function createEpisodeAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const roadmapId = contentId.parse(formData.get('roadmapId'));
  const nodeId = contentId.parse(formData.get('nodeId'));
  if (await isRateLimited('adminWrite', admin.userId)) redirect(`/admin/content/${roadmapId}?topic=${nodeId}&error=busy`);
  const id = await createEpisode(getDb(), roadmapId, nodeId, admin.userId);
  if (!id) redirect(`/admin/content/${roadmapId}`);
  updateTag(CONTENT_TAG);
  redirect(`/admin/content/${roadmapId}/${id}?new=1`);
}

/** One episode's fields (its lesson saves on its own). */
export async function saveEpisodeAction(_prev: ContentSaveState, formData: FormData): Promise<ContentSaveState> {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) return { status: 'error', message: 'Your session ended. Sign in again.' };
  if (await isRateLimited('adminWrite', admin.userId)) return { status: 'error', message: 'Too many saves. Wait a few minutes.' };
  const parsed = episodeEdit.safeParse(payload(formData));
  if (!parsed.success) return { status: 'error', message: 'Some fields need fixing.', issues: issues(parsed.error) };
  let done;
  try {
    done = await saveEpisode(getDb(), parsed.data, admin.userId);
  } catch (e) {
    console.error('[admin] episode save failed', e);
    return { status: 'error', message: isDup(e) ? 'Another episode in this roadmap uses that address (slug).' : 'Saving failed. Try again.' };
  }
  if (done === 'missing') return { status: 'error', message: 'This episode was deleted. Reload the page.' };
  if (done === 'bad-topic') return { status: 'error', message: 'That topic is gone. Reload the page.' };
  updateTag(CONTENT_TAG);
  return { status: 'saved', at: Date.now() };
}

export async function deleteEpisodeAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const roadmapId = contentId.parse(formData.get('roadmapId'));
  const id = contentId.parse(formData.get('id'));
  const topic = String(formData.get('nodeId') ?? '');
  const t = await trashEpisode(getDb(), roadmapId, id, admin.userId);
  await purgeTrash(getDb()).catch(() => 0);
  updateTag(CONTENT_TAG);
  redirect(`/admin/content/${roadmapId}?${topic ? `topic=${encodeURIComponent(topic)}&` : ''}done=episode-deleted${t ? `&trashed=${t}` : ''}`);
}

export type BulkState = { status: 'saved'; message: string } | { status: 'error'; message: string };

/** Several episodes at once: a new stage, or another topic. */
export async function bulkEpisodesAction(input: unknown): Promise<BulkState> {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) return { status: 'error', message: 'Your session ended. Sign in again.' };
  if (await isRateLimited('adminWrite', admin.userId)) return { status: 'error', message: 'Too many saves. Wait a few minutes.' };
  const parsed = bulkInput.safeParse(input);
  if (!parsed.success) return { status: 'error', message: 'Pick episodes and one change.' };
  let r;
  try {
    r = await bulkEpisodes(getDb(), parsed.data, admin.userId);
  } catch (e) {
    console.error('[admin] bulk change failed', e);
    return { status: 'error', message: 'Nothing changed. Try again.' };
  }
  if (!r) return { status: 'error', message: 'That topic is gone. Reload the page.' };
  updateTag(CONTENT_TAG);
  const n = (k: number) => `${k} episode${k === 1 ? '' : 's'}`;
  return {
    status: 'saved',
    message: `${n(r.changed)} changed.${r.skipped ? ` ${n(r.skipped)} skipped: an episode needs its YouTube link to be published.` : ''}`,
  };
}

/** The video's title from YouTube (oEmbed, no key), to fill an empty title. Null when YouTube doesn't answer. */
export async function youtubeTitleAction(videoId: string): Promise<string | null> {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) return null;
  if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) return null;
  if (await isRateLimited('adminPreview', admin.userId)) return null;
  try {
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}`, {
      signal: AbortSignal.timeout(5000),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { title?: unknown };
    return typeof body.title === 'string' ? body.title.slice(0, 160) : null;
  } catch {
    return null;
  }
}

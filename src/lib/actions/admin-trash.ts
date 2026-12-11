'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getDb } from '@/db';
import { assertAdmin } from '@/lib/auth/dal';
import { CONTENT_TAG } from '@/lib/content/schema';
import { POSTS_TAG } from '@/lib/posts/schema';
import { defaultProjects } from '@/lib/projects/defaults';
import { readProjects, writeProjects } from '@/lib/projects/repo';
import { projects, PROJECTS_TAG } from '@/lib/projects/schema';
import { isRateLimited } from '@/lib/ratelimit';
import { deleteFromTrash, readTrashItem, restoreFromTrash, type RestoreResult } from '@/lib/trash/repo';

export type RestoreState = { ok: true; message: string; href: string } | { ok: false; message: string };

const trashId = z.string().uuid();

const WHY: Record<Exclude<RestoreResult, { ok: true }>['reason'], string> = {
  missing: 'It’s no longer in the trash.',
  taken: 'Something else uses its address now. Change that one, then try again.',
  'no-topic': 'Its topic was deleted. Make the topic again first.',
  project: 'Couldn’t put the project back.',
};

/** A project lives in one settings list: it goes back at its old place, if its address is free. */
async function restoreProject(id: string, userId: string): Promise<RestoreState> {
  const db = getDb();
  const t = await readTrashItem(db, id);
  if (!t) return { ok: false, message: WHY.missing };
  const { item, index } = t.data as { item: unknown; index: number };
  const current = (await readProjects(db)) ?? defaultProjects;
  if (current.items.some((p) => p.slug === t.itemId)) return { ok: false, message: WHY.taken };
  const items = [...current.items];
  items.splice(Math.min(Math.max(0, Number(index) || 0), items.length), 0, item as (typeof items)[number]);
  const checked = projects.safeParse({ ...current, items });
  if (!checked.success) return { ok: false, message: WHY.project };
  await writeProjects(db, checked.data, userId, `restore ${t.itemId}`);
  await deleteFromTrash(db, id, null);
  updateTag(PROJECTS_TAG);
  return { ok: true, message: 'Project put back.', href: `/admin/projects/${t.itemId}` };
}

/** Puts something back from the trash. */
export async function restoreAction(id: string): Promise<RestoreState> {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) return { ok: false, message: 'Your session ended. Sign in again.' };
  if (await isRateLimited('adminWrite', admin.userId)) return { ok: false, message: 'Too many changes. Wait a few minutes.' };
  const parsed = trashId.safeParse(id);
  if (!parsed.success) return { ok: false, message: WHY.missing };
  try {
    const t = await readTrashItem(getDb(), parsed.data);
    if (t?.kind === 'project') return await restoreProject(parsed.data, admin.userId);
    const r = await restoreFromTrash(getDb(), parsed.data, admin.userId);
    if (!r.ok) return { ok: false, message: WHY[r.reason] };
    if (r.kind === 'post') updateTag(POSTS_TAG);
    if (r.kind === 'episode') updateTag(CONTENT_TAG);
    revalidatePath('/admin', 'layout');
    return { ok: true, message: `${r.kind[0].toUpperCase()}${r.kind.slice(1)} put back.`, href: r.href };
  } catch (e) {
    console.error('[admin] restore failed', e);
    return { ok: false, message: 'Couldn’t put it back. Try again.' };
  }
}

/** Deletes one thing from the trash for good. */
export async function deleteForeverAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) redirect('/admin/login');
  if (await isRateLimited('adminWrite', admin.userId)) redirect('/admin/trash?error=busy');
  const parsed = trashId.safeParse(formData.get('id'));
  if (parsed.success) await deleteFromTrash(getDb(), parsed.data, admin.userId);
  redirect('/admin/trash?done=deleted');
}

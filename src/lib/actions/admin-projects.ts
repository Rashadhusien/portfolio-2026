'use server';

import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { getDb } from '@/db';
import { assertAdmin } from '@/lib/auth/dal';
import { defaultProjects } from '@/lib/projects/defaults';
import { readProjects, writeProjects } from '@/lib/projects/repo';
import { project, projects, PROJECTS_TAG, type Projects } from '@/lib/projects/schema';
import { isRateLimited } from '@/lib/ratelimit';
import { addToTrash, purgeTrash } from '@/lib/trash/repo';
import type { SaveState } from './admin-settings';

const issues = (e: { issues: { path: PropertyKey[]; message: string }[] }) =>
  e.issues.map((i) => ({ path: i.path.map(String).join('.'), message: i.message }));

const signedOut: SaveState = { status: 'error', message: 'Your session ended. Sign in again.' };
const tooMany: SaveState = { status: 'error', message: 'Too many saves. Wait a few minutes.' };

async function commit(next: Projects, userId: string, what: string): Promise<SaveState | null> {
  const checked = projects.safeParse(next);
  if (!checked.success) return { status: 'error', message: checked.error.issues[0]?.message ?? 'Some fields need fixing.', issues: issues(checked.error) };
  try {
    await writeProjects(getDb(), checked.data, userId, what);
  } catch (e) {
    console.error('[admin] projects save failed', e);
    return { status: 'error', message: 'Saving failed. Try again.' };
  }
  updateTag(PROJECTS_TAG);
  return null;
}

/** Saves one project (new when `original` is empty), keeping the others and the order. */
export async function saveProjectAction(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) return signedOut;
  if (await isRateLimited('adminWrite', admin.userId)) return tooMany;

  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get('payload') ?? '').slice(0, 200_000));
  } catch {
    return { status: 'error', message: 'The form could not be read.' };
  }
  const parsed = project.safeParse(raw);
  if (!parsed.success) return { status: 'error', message: 'Some fields need fixing.', issues: issues(parsed.error) };

  const original = String(formData.get('original') ?? '');
  const current = (await readProjects(getDb())) ?? defaultProjects;
  const index = current.items.findIndex((p) => p.slug === original);
  if (original && index === -1) return { status: 'error', message: 'This project was deleted. Reload the page.' };
  const items = [...current.items];
  if (index === -1) items.push(parsed.data);
  else items[index] = parsed.data;

  const failed = await commit({ items }, admin.userId, parsed.data.slug);
  if (failed) return failed;
  // New project, or its address changed: go to its new page.
  if (parsed.data.slug !== original) redirect(`/admin/projects/${parsed.data.slug}?saved=1`);
  return { status: 'saved', at: Date.now() };
}

/** Saves the order (the first is featured on the home page). */
export async function saveProjectOrderAction(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) return signedOut;
  if (await isRateLimited('adminWrite', admin.userId)) return tooMany;
  const order = String(formData.get('order') ?? '').split(',');
  const current = (await readProjects(getDb())) ?? defaultProjects;
  const bySlug = new Map(current.items.map((p) => [p.slug, p]));
  if (order.length !== current.items.length || order.some((s) => !bySlug.has(s))) {
    return { status: 'error', message: 'The list changed somewhere else. Reload the page.' };
  }
  const failed = await commit({ items: order.map((s) => bySlug.get(s)!) }, admin.userId, 'order');
  return failed ?? { status: 'saved', at: Date.now() };
}

/** Moves a project to the trash (its uploaded pictures stay in Blob, so putting it back brings them too). */
export async function deleteProjectAction(formData: FormData) {
  const admin = await assertAdmin().catch(() => null);
  if (!admin || (await isRateLimited('adminWrite', admin.userId))) redirect('/admin/login');
  const slug = String(formData.get('slug') ?? '');
  const current = (await readProjects(getDb())) ?? defaultProjects;
  const index = current.items.findIndex((p) => p.slug === slug);
  if (index < 0) redirect('/admin/projects');
  const item = current.items[index];
  const failed = await commit({ items: current.items.filter((p) => p.slug !== slug) }, admin.userId, `delete ${slug}`);
  if (failed) redirect(`/admin/projects/${slug}?error=delete`);
  const t = await addToTrash(getDb(), 'project', slug, item.en.name || item.ar.name || slug, { item, index }, admin.userId).catch(() => null);
  await purgeTrash(getDb()).catch(() => 0);
  redirect(`/admin/projects${t ? `?trashed=${t}` : ''}`);
}

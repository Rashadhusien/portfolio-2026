'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getDb } from '@/db';
import { assertAdmin } from '@/lib/auth/dal';
import { purgeTrash, trashMessage } from '@/lib/trash/repo';
import { setStatus, STATUSES, type MessageStatus } from '@/lib/inbox/repo';
import { isRateLimited } from '@/lib/ratelimit';

const isStatus = (v: unknown): v is MessageStatus => STATUSES.includes(v as MessageStatus);

/** Marks a message new, replied or archived. Answers instead of redirecting, so the button can change at once (optimistic). */
export async function messageStatusAction(id: string, status: string): Promise<{ ok: boolean; message?: string }> {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) return { ok: false, message: 'Your session ended. Sign in again.' };
  if (await isRateLimited('adminWrite', admin.userId)) return { ok: false, message: 'Too many changes. Wait a few minutes.' };
  if (typeof id !== 'string' || !id || id.length > 100 || !isStatus(status)) return { ok: false, message: 'That change isn’t possible.' };
  try {
    if (!(await setStatus(getDb(), id, status, admin.userId))) return { ok: false, message: 'This message was deleted.' };
  } catch (e) {
    console.error('[admin] message status failed', e);
    return { ok: false, message: 'It wasn’t saved. Try again.' };
  }
  revalidatePath('/admin', 'layout');
  return { ok: true };
}

/** Moves a message to the trash (it stays in your email too). */
export async function deleteMessageAction(formData: FormData) {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) redirect('/admin/login');
  if (await isRateLimited('adminWrite', admin.userId)) redirect('/admin/inbox?error=busy');
  const id = String(formData.get('id') ?? '');
  const t = await trashMessage(getDb(), id, admin.userId);
  await purgeTrash(getDb()).catch(() => 0);
  revalidatePath('/admin', 'layout');
  redirect(`/admin/inbox?done=deleted${t ? `&trashed=${t}` : ''}`);
}

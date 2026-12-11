'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getDb } from '@/db';
import { assertAdmin } from '@/lib/auth/dal';
import { deleteMessage, setStatus, STATUSES, type MessageStatus } from '@/lib/inbox/repo';
import { isRateLimited } from '@/lib/ratelimit';

const isStatus = (v: unknown): v is MessageStatus => STATUSES.includes(v as MessageStatus);

/** Marks a message new, replied or archived. */
export async function setMessageStatusAction(formData: FormData) {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) redirect('/admin/login');
  if (await isRateLimited('adminWrite', admin.userId)) redirect('/admin/inbox?error=busy');
  const id = String(formData.get('id') ?? '');
  const status = formData.get('status');
  if (!id || !isStatus(status)) redirect('/admin/inbox');
  await setStatus(getDb(), id, status, admin.userId);
  revalidatePath('/admin', 'layout');
  redirect(`/admin/inbox/${id}?done=${status}`);
}

/** Deletes a message for good (it stays in your email). */
export async function deleteMessageAction(formData: FormData) {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) redirect('/admin/login');
  if (await isRateLimited('adminWrite', admin.userId)) redirect('/admin/inbox?error=busy');
  const id = String(formData.get('id') ?? '');
  await deleteMessage(getDb(), id, admin.userId);
  revalidatePath('/admin', 'layout');
  redirect('/admin/inbox?done=deleted');
}

'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { getDb } from '@/db';
import { auditLog } from '@/db/schema';
import { assertAdmin } from '@/lib/auth/dal';
import { COLS, ROWS } from '@/lib/guestbook';
import { GUESTBOOK_TAG, removeCell } from '@/lib/guestbook-store';
import { isRateLimited } from '@/lib/ratelimit';

/** Removes a name from the guestbook board. */
export async function removeCellAction(formData: FormData) {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) redirect('/admin/login');
  if (await isRateLimited('adminWrite', admin.userId)) redirect('/admin/guestbook?error=busy');
  const x = Number(formData.get('x'));
  const y = Number(formData.get('y'));
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= COLS || y >= ROWS) redirect('/admin/guestbook');
  const name = String(formData.get('name') ?? '').slice(0, 40);
  if (await removeCell(x, y)) {
    await getDb().insert(auditLog).values({ userId: admin.userId, action: 'delete', entity: 'guestbook', entityId: `${x},${y}`, detail: { name } });
    updateTag(GUESTBOOK_TAG);
  }
  revalidatePath('/admin/guestbook');
  redirect('/admin/guestbook?done=removed');
}

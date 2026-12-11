'use server';

import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getDb } from '@/db';
import { auditLog, passkey } from '@/db/schema';
import { assertAdmin } from '@/lib/auth/dal';
import { isRateLimited } from '@/lib/ratelimit';

/** Removes one of your passkeys. Removing the last one turns the second step off. */
export async function deletePasskeyAction(formData: FormData) {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) redirect('/admin/login');
  if (await isRateLimited('adminWrite', admin.userId)) redirect('/admin/security?error=busy');
  const id = z.string().min(1).max(200).safeParse(formData.get('id'));
  if (!id.success) redirect('/admin/security');
  const db = getDb();
  const gone = await db
    .delete(passkey)
    .where(and(eq(passkey.id, id.data), eq(passkey.userId, admin.userId)))
    .returning({ name: passkey.name });
  if (gone.length) await db.insert(auditLog).values({ userId: admin.userId, action: 'delete', entity: 'passkey', entityId: id.data, detail: { name: gone[0].name } });
  revalidatePath('/admin', 'layout');
  redirect('/admin/security?done=removed');
}

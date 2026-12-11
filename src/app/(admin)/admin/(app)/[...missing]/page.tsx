import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/dal';

/** Any other /admin/… address: the dashboard's own "not here" page, inside the frame. */
export default async function Missing() {
  await requireAdmin();
  notFound();
}

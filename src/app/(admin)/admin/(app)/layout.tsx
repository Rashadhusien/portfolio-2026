import { cookies } from 'next/headers';
import { AdminFrame } from '@/components/admin/frame/AdminFrame';
import { getDb } from '@/db';
import { requireAdmin } from '@/lib/auth/dal';
import { countByStatus } from '@/lib/inbox/repo';

/** New messages, for the Inbox badge (0 when the database can't be read). */
async function newMessages() {
  try {
    return (await countByStatus(getDb())).new;
  } catch {
    return 0;
  }
}

/**
 * Every dashboard page except sign-in sits in this frame, so loading.tsx and error.tsx show inside it.
 * The check here keeps the frame from anyone else; each page still calls requireAdmin() itself, because a
 * layout isn't run again when you move between its pages.
 */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [unread, jar] = await Promise.all([newMessages(), cookies()]);
  return (
    <AdminFrame admin={{ name: admin.name, image: admin.image }} unread={unread} defaultOpen={jar.get('sidebar_state')?.value !== 'false'}>
      {children}
    </AdminFrame>
  );
}

import { OverviewBody } from '@/components/admin/Overview';
import { requireAdmin } from '@/lib/auth/dal';

export default async function Overview() {
  const admin = await requireAdmin();
  return <OverviewBody name={admin.name} passkeys={admin.passkeys} />;
}

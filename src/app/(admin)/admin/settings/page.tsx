import type { Metadata } from 'next';
import { AdminShell } from '@/components/admin/AdminShell';
import { SettingsForm } from '@/components/admin/SettingsForm';
import { getDb } from '@/db';
import { requireAdmin } from '@/lib/auth/dal';
import { defaultSettings } from '@/lib/settings/defaults';
import { readSettings } from '@/lib/settings/repo';

export const metadata: Metadata = { title: 'Settings' };

export default async function SettingsPage() {
  const admin = await requireAdmin();
  // Straight from the database (not the public cache), so the form shows what was last saved.
  const settings = (await readSettings(getDb())) ?? defaultSettings;

  return (
    <AdminShell admin={admin} active="/admin/settings">
      <h1 className="font-display text-3xl font-semibold md:text-4xl">Settings</h1>
      <p className="mt-2 text-ink-muted">Saved changes show on the site within seconds.</p>
      <SettingsForm initial={settings} />
    </AdminShell>
  );
}

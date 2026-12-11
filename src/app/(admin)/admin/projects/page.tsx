import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminShell } from '@/components/admin/AdminShell';
import { ProjectOrder } from '@/components/admin/ProjectOrder';
import { Button } from '@/components/admin/ui/button';
import { getDb } from '@/db';
import { requireAdmin } from '@/lib/auth/dal';
import { defaultProjects } from '@/lib/projects/defaults';
import { readProjects } from '@/lib/projects/repo';

export const metadata: Metadata = { title: 'Projects' };

export default async function ProjectsAdminPage() {
  const admin = await requireAdmin();
  const { items } = (await readProjects(getDb())) ?? defaultProjects;
  const rows = items.map((p) => ({
    slug: p.slug,
    name: p.en.name,
    category: p.en.category,
    hidden: !!p.hidden,
    cover: p.gallery.find((g) => g.kind === 'desktop')?.src ?? (p.video ? `${p.video}-poster.webp` : null),
  }));

  return (
    <AdminShell admin={admin} active="/admin/projects">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold md:text-4xl">Projects</h1>
          <p className="text-ink-muted mt-2">Drag to change the order on the site.</p>
        </div>
        <Button asChild size="lg">
          <Link href="/admin/projects/new">+ New project</Link>
        </Button>
      </div>
      <ProjectOrder key={rows.map((r) => r.slug).join()} initial={rows} />
    </AdminShell>
  );
}

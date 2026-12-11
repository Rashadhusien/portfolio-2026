import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DeleteProject } from '@/components/admin/DeleteProject';
import { ProjectEditor } from '@/components/admin/ProjectEditor';
import { getDb } from '@/db';
import { requireAdmin } from '@/lib/auth/dal';
import { defaultProjects } from '@/lib/projects/defaults';
import { readProjects } from '@/lib/projects/repo';
import type { Project } from '@/lib/projects/schema';
import { PageCrumbs } from '@/components/admin/frame/crumbs';

export const metadata: Metadata = { title: 'Project' };

const emptyText = { name: '', category: '', summary: '', role: '', highlights: [], learned: [], results: [] };
const blank: Project = { slug: '', hidden: true, year: String(new Date().getFullYear()), url: '', tags: [], gallery: [], en: emptyText, ar: emptyText };

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export default async function ProjectAdminPage({ params, searchParams }: Props) {
  await requireAdmin();
  const { slug } = await params;
  const q = await searchParams;
  const isNew = slug === 'new';
  const { items } = (await readProjects(getDb())) ?? defaultProjects;
  const project = isNew ? blank : items.find((p) => p.slug === slug);
  if (!project) notFound();

  return (
    <>
      <PageCrumbs items={[{ label: isNew ? 'New project' : project.en.name }]} />
      <Link href="/admin/projects" className="text-ink-muted inline-flex min-h-11 items-center text-sm font-semibold mouse:hover:text-ink">
        ← All projects
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold md:text-4xl">{isNew ? 'New project' : project.en.name}</h1>
        {!isNew && !project.hidden && (
          <Link href={`/work/${project.slug}`} className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
            Open on the site ↗
          </Link>
        )}
      </div>
      {isNew && <p className="text-ink-muted mt-2">New projects start hidden. Turn on “Show on the site” when it’s ready.</p>}
      {q.error === 'delete' && (
        <p role="alert" className="text-red-ink mt-2">
          Couldn’t delete it (at least one project has to stay visible).
        </p>
      )}
      <ProjectEditor key={project.slug} initial={project} original={isNew ? '' : project.slug} justSaved={q.saved === '1'} />
      {!isNew && (
        <div className="border-line mt-16 border-t pt-6">
          <DeleteProject slug={project.slug} name={project.en.name} />
        </div>
      )}
    </>
  );
}

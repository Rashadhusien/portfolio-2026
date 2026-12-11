import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminShell } from '@/components/admin/AdminShell';
import { ListEditor, type FieldSpec } from '@/components/admin/ListEditor';
import { getDb } from '@/db';
import { requireAdmin } from '@/lib/auth/dal';
import { defaultPortfolio } from '@/lib/portfolio/defaults';
import { readPortfolio } from '@/lib/portfolio/repo';
import { SHAPES, type PortfolioSection } from '@/lib/portfolio/schema';

export const metadata: Metadata = { title: 'Portfolio' };

const SECTIONS: Record<PortfolioSection, { label: string; title: string; where: string; fields: FieldSpec[]; blank: Record<string, unknown> }> = {
  experience: {
    label: 'Experience',
    title: 'Job',
    where: 'Home (experience, about) and /cv',
    fields: [
      { key: 'role', label: 'Role', type: 'text' },
      { key: 'company', label: 'Company', type: 'text' },
      { key: 'type', label: 'Type', type: 'text', hint: 'e.g. Part-time · Remote' },
      { key: 'period', label: 'Period', type: 'text', hint: 'e.g. Jul 2026 — Present' },
      { key: 'points', label: 'What you did', type: 'lines' },
      { key: 'current', label: 'I work here now', type: 'bool' },
    ],
    blank: { role: '', company: '', type: '', period: '', points: [] },
  },
  learning: {
    label: 'Learning',
    title: 'Course',
    where: 'Home (experience) and /cv',
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'place', label: 'Where', type: 'text' },
      { key: 'year', label: 'Year', type: 'text' },
      { key: 'note', label: 'Note', type: 'text' },
    ],
    blank: { title: '', place: '', year: '', note: '' },
  },
  services: {
    label: 'Services',
    title: 'Service',
    where: 'Home (services)',
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'body', label: 'Description', type: 'textarea' },
      { key: 'headings', label: 'Points', type: 'lines' },
      { key: 'shape', label: 'Life grid pattern', type: 'select', options: SHAPES },
    ],
    blank: { title: '', body: '', headings: [], shape: 'glider' },
  },
  testimonials: {
    label: 'Testimonials',
    title: 'Testimonial',
    where: 'Home (people say)',
    fields: [
      { key: 'quote', label: 'What they said', type: 'textarea' },
      { key: 'author', label: 'Name', type: 'text' },
      { key: 'position', label: 'Position', type: 'text' },
      { key: 'relation', label: 'How they know you', type: 'text', hint: 'e.g. Client, Teammate' },
      { key: 'tags', label: 'Tags', type: 'lines' },
      { key: 'profile', label: 'Photo', type: 'url', hint: 'A picture on the site, e.g. /images/name.webp' },
      { key: 'link', label: 'Link', type: 'url', hint: 'LinkedIn or site, https://…' },
      { key: 'client', label: 'Client (shown first)', type: 'bool' },
    ],
    blank: { quote: '', author: '', position: '', tags: [] },
  },
  uses: {
    label: 'Uses',
    title: 'Group',
    where: '/uses',
    fields: [
      { key: 'group', label: 'Group', type: 'text' },
      {
        key: 'items',
        label: 'Tools',
        type: 'list',
        title: 'Tool',
        fields: [
          { key: 'name', label: 'Name', type: 'text' },
          { key: 'note', label: 'Note', type: 'textarea' },
          { key: 'url', label: 'Link', type: 'url' },
        ],
        blank: { name: '', note: '' },
      },
    ],
    blank: { group: '', items: [] },
  },
};

const chip =
  'flex min-h-11 shrink-0 items-center rounded-full border border-line px-4 text-sm font-semibold aria-[current=page]:border-red aria-[current=page]:text-red-ink mouse:hover:border-red';

export default async function PortfolioAdminPage({ searchParams }: { searchParams: Promise<{ s?: string; lang?: string }> }) {
  const admin = await requireAdmin();
  const q = await searchParams;
  const section = (Object.keys(SECTIONS) as PortfolioSection[]).find((k) => k === q.s) ?? 'experience';
  const locale = q.lang === 'ar' ? 'ar' : 'en';
  const spec = SECTIONS[section];
  // Straight from the database (not the public cache), so the form shows what was last saved.
  const data = (await readPortfolio(getDb())) ?? defaultPortfolio;
  const href = (s: string, l: string) => `/admin/portfolio?s=${s}&lang=${l}`;

  return (
    <AdminShell admin={admin} active="/admin/portfolio">
      <h1 className="font-display text-3xl font-semibold md:text-4xl">Portfolio</h1>
      <nav aria-label="Sections" className="swipe-row -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
        {(Object.keys(SECTIONS) as PortfolioSection[]).map((k) => (
          <Link key={k} href={href(k, locale)} aria-current={k === section ? 'page' : undefined} className={chip}>
            {SECTIONS[k].label}
          </Link>
        ))}
      </nav>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-ink-muted text-sm">Shows on: {spec.where}</p>
        <nav aria-label="Language" className="flex gap-2">
          <Link href={href(section, 'en')} aria-current={locale === 'en' ? 'page' : undefined} className={chip}>
            English
          </Link>
          <Link href={href(section, 'ar')} aria-current={locale === 'ar' ? 'page' : undefined} className={chip} lang="ar">
            العربي
          </Link>
        </nav>
      </div>
      <ListEditor
        key={`${section}-${locale}`}
        section={section}
        locale={locale}
        title={spec.title}
        fields={spec.fields}
        blank={spec.blank}
        initial={data[locale][section] as Record<string, unknown>[]}
      />
    </AdminShell>
  );
}

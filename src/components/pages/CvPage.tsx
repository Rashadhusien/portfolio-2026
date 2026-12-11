import type { Metadata } from 'next';
import { Footer } from '@/components/design/Footer';
import { getDict, type Locale } from '@/lib/dict';
import { getLivePortfolio } from '@/lib/portfolio/live';
import { getLiveWorks } from '@/lib/projects/live';
import { buildMetadata } from '@/lib/metadata';

export function cvMetadata(locale: Locale): Metadata {
  const { ui } = getDict(locale);
  return buildMetadata(locale, '/cv', { title: ui.cvPage.metaTitle, description: ui.cvPage.metaDescription });
}

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-teal-ink border-line mb-4 border-b pb-2 font-mono text-sm tracking-wider uppercase print:mb-2 print:text-xs">
      {children}
    </h2>
  );
}

/**
 * The CV, built from the same data as the rest of the site. It is a normal page on screen,
 * and prints as an A4 CV: `npm run cv` saves it as public/cv-en.pdf and public/cv-ar.pdf.
 */
export async function CvPage({ locale }: { locale: Locale }) {
  const { site, socialLinks, stack, ui } = getDict(locale);
  const works = await getLiveWorks(locale);
  const { experience, learning } = await getLivePortfolio(locale);
  const t = ui.cvPage;
  const social = (name: string) => socialLinks.find((l) => l.label === name)?.url ?? '';
  const contact = [
    { label: site.email, url: `mailto:${site.email}` },
    { label: `+${site.whatsapp.split('/').pop()}`, url: site.whatsapp },
    { label: bare(site.url), url: site.url },
    { label: bare(social('LinkedIn')), url: social('LinkedIn') },
    { label: bare(social('GitHub')), url: social('GitHub') },
  ].filter((c) => c.url);

  return (
    <div id="app" className="relative min-h-full">
      <main className="common-padding! pt-28! md:pt-36! print:pt-0!">
        <header className="border-line flex flex-col gap-6 border-b pb-8 md:flex-row md:items-end md:justify-between print:pb-4">
          <div>
            <p className="text-ink-muted font-mono text-sm uppercase print:hidden">( {t.label} )</p>
            <h1 className="heading-2 mt-3 leading-none font-semibold print:mt-0 print:text-4xl">{site.name}</h1>
            <p className="heading-5 font-display mt-2 print:text-lg">
              {site.role} · {site.city}
              {locale === 'ar' ? '، ' : ', '}
              {site.country}
            </p>
          </div>
          <a
            href={t.pdf}
            download
            className="bg-red text-on-red tap self-start rounded-full px-6 py-3 font-mono text-sm uppercase md:self-auto print:hidden"
          >
            {t.download} ↓
          </a>
        </header>

        <div className="grid gap-10 py-10 md:grid-cols-12 md:gap-x-10 print:gap-6 print:py-5">
          <div className="space-y-10 md:col-span-8 print:space-y-5">
            <section>
              <Heading>{t.profile}</Heading>
              <p className="text-lg leading-relaxed print:text-sm">{ui.hero.intro}</p>
            </section>

            <section>
              <Heading>{t.experience}</Heading>
              <ol className="space-y-6 print:space-y-3">
                {experience.map((job) => (
                  <li key={job.company}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <h3 className="font-display text-xl font-semibold print:text-base">
                        <bdi>{job.role}</bdi> · <bdi>{job.company}</bdi>
                      </h3>
                      <p dir="auto" className="text-ink-muted font-mono text-xs">
                        {job.period}
                      </p>
                    </div>
                    <p className="text-ink-muted text-sm">{job.type}</p>
                    <ul className="mt-2 list-disc space-y-1 ps-5 text-base leading-relaxed print:text-sm print:leading-snug">
                      {job.points.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </section>

            <section>
              <Heading>{t.projects}</Heading>
              <ul className="space-y-5 print:space-y-3">
                {works.map((w) => (
                  <li key={w.slug}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <h3 className="font-display text-xl font-semibold print:text-base">
                        <a href={w.url} target="_blank" rel="noopener noreferrer" className="cv-link tap underline-offset-4 hover:underline print:min-h-0">
                          {w.name}
                        </a>
                      </h3>
                      <p className="text-ink-muted font-mono text-xs">{w.year}</p>
                    </div>
                    <p className="text-ink-muted text-sm">
                      {w.category} · {w.tags.join(', ')}
                    </p>
                    <p className="mt-1.5 text-base leading-relaxed print:text-sm print:leading-snug">{w.summary}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="space-y-10 md:col-span-4 print:space-y-5">
            <section>
              <Heading>{t.contact}</Heading>
              <ul dir="ltr" className="space-y-1 text-start font-mono text-sm rtl:text-end print:text-xs">
                {contact.map((c) => (
                  <li key={c.url}>
                    <a href={c.url} className="cv-link tap break-all underline-offset-4 hover:underline print:min-h-0">
                      {c.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <Heading>{t.skills}</Heading>
              <dl className="space-y-3 print:space-y-1.5">
                {stack.map((g) => (
                  <div key={g.group}>
                    <dt className="text-ink-muted text-sm">{g.group}</dt>
                    <dd className="text-base print:text-sm">{g.items.join(', ')}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section>
              <Heading>{t.education}</Heading>
              <ul className="space-y-4 print:space-y-2">
                {learning.map((l) => (
                  <li key={l.title}>
                    <p className="font-semibold print:text-sm">{l.title}</p>
                    <p className="text-ink-muted text-sm print:text-xs">
                      {l.place} · {l.year}
                    </p>
                    <p className="text-ink-muted text-sm print:text-xs">{l.note}</p>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </main>
      <div className="print:hidden">
        <Footer />
      </div>
    </div>
  );
}

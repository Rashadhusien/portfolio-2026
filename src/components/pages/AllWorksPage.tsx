import type { Metadata } from 'next';
import NextLink from 'next/link';
import { Footer } from '@/components/design/Footer';
import { pad, WorkCard } from '@/components/work/WorkCard';
import { getDict, localePath, type Locale } from '@/lib/dict';
import { buildMetadata } from '@/lib/metadata';
import { getLiveWorks } from '@/lib/projects/live';

export function allWorksMetadata(locale: Locale): Metadata {
  const { ui } = getDict(locale);
  return buildMetadata(locale, '/work', { title: ui.allWorks.metaTitle, description: ui.allWorks.metaDescription });
}

/** /work: every project as a card (screenshots only; each project page plays its video). */
export async function AllWorksPage({ locale }: { locale: Locale }) {
  const { ui } = getDict(locale);
  const works = await getLiveWorks(locale);
  const t = ui.allWorks;

  return (
    <div id="app" className="relative min-h-full">
      <main className="common-padding! pt-28! md:pt-36!">
        <header className="border-line grid grid-cols-12 gap-y-6 border-b pb-10 md:pb-12">
          <div className="col-span-full lg:col-span-8">
            <p className="text-ink-muted flex items-center gap-2 font-mono text-sm uppercase">
              <span aria-hidden="true" className="bg-red rh-cursor-blink inline-block size-2.5 rounded-[var(--radius-cell)]" />( <span className="text-red-ink">{pad(works.length)}</span> {t.label} )
            </p>
            <h1 className="heading-1 mt-4 leading-[0.92] font-semibold">{t.title}</h1>
          </div>
          <div className="col-span-full flex flex-col justify-end lg:col-span-4">
            <p className="heading-6 leading-relaxed">{t.intro}</p>
          </div>
        </header>

        <div data-cursor="view" className="mt-10 grid gap-x-6 gap-y-12 md:mt-14 md:grid-cols-2">
          {works.map((work, i) => (
            <WorkCard
              key={work.slug}
              work={work}
              number={i + 1}
              href={localePath(locale, `/work/${work.slug}`)}
              t={ui.works}
              arrow={ui.arrow}
              sizes="(min-width: 48rem) 45vw, 100vw"
            />
          ))}
        </div>

        <section className="border-line mt-16 mb-16 flex flex-col items-start gap-5 border-t pt-10 md:mt-24 md:flex-row md:items-center md:justify-between">
          <p className="heading-3 leading-tight font-semibold">{t.cta}</p>
          <NextLink
            href={localePath(locale, '/contact')}
            className="bg-red text-on-red inline-flex min-h-12 items-center gap-2 rounded-full px-7 text-sm font-semibold uppercase"
          >
            {t.ctaButton} {ui.arrow}
          </NextLink>
        </section>
      </main>
      <Footer />
    </div>
  );
}

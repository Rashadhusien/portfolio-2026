import type { Metadata } from 'next';
import NextLink from 'next/link';
import { notFound } from 'next/navigation';
import { ViewTransition } from 'react';
import { Footer } from '@/components/design/Footer';
import { ScreenCard } from '@/components/design/ScreenCard';
import { workCover } from '@/lib/data.common';
import { Gallery } from '@/components/work/Gallery';
import { getDict, localePath, type Locale } from '@/lib/dict';
import { buildMetadata } from '@/lib/metadata';
import { getLiveWorks } from '@/lib/projects/live';

export const workSlugs = async () => (await getLiveWorks('en')).map((w) => ({ slug: w.slug }));

export async function workMetadata(locale: Locale, slug: string): Promise<Metadata> {
  const { site, ui } = getDict(locale);
  const works = await getLiveWorks(locale);
  const work = works.find((w) => w.slug === slug);
  if (!work) return {};
  return buildMetadata(locale, `/work/${work.slug}`, {
    title: `${work.name} — ${ui.meta.caseStudy} | ${site.name}`,
    description: work.summary,
  });
}

export async function WorkPage({ locale, slug }: { locale: Locale; slug: string }) {
  const { site, ui } = getDict(locale);
  const works = await getLiveWorks(locale);
  const t = ui.work;
  const index = works.findIndex((w) => w.slug === slug);
  if (index === -1) notFound();

  const work = works[index];
  const next = works[(index + 1) % works.length];

  const details = [
    { label: t.year, value: work.year },
    { label: t.type, value: work.category },
    { label: t.role, value: work.role },
  ];

  const abs = (src: string) => (src.startsWith('http') ? src : `${site.url}${src}`);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: work.name,
    description: work.summary,
    url: `${site.url}${localePath(locale, `/work/${work.slug}`)}`,
    image: abs(workCover(work)),
    dateCreated: work.year,
    genre: work.category,
    keywords: work.tags.join(', '),
    inLanguage: locale,
    creator: { '@type': 'Person', name: site.name, url: site.url },
    ...(work.url ? { sameAs: work.url } : {}),
  };

  return (
    <div id="app" className="relative min-h-full">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <main className="common-padding! pt-28! md:pt-36!">
        <NextLink
          href={localePath(locale, '/#works')}
          className="tap heading-6 text-tone-500 hover:text-ink font-medium uppercase transition-colors"
        >
          {ui.arrow === '→' ? '←' : '→'} {t.back}
        </NextLink>

        <header className="border-line mt-8 grid grid-cols-12 gap-y-8 border-b pb-10">
          <div className="col-span-full lg:col-span-8">
            <p className="heading-6 text-tone-500 font-mono uppercase">
              <bdi dir="ltr">( {String(index + 1).padStart(2, '0')} / {String(works.length).padStart(2, '0')} )</bdi> —{' '}
              {t.caseStudy}
            </p>
            <ViewTransition name={`work-title-${work.slug}`} share="morph" default="none">
              <h1 className="heading-1-alt lg:heading-1 mt-4 leading-[0.9] font-semibold">
                {work.name}
              </h1>
            </ViewTransition>
          </div>
          <div className="col-span-full flex flex-wrap items-end gap-2 lg:col-span-4 lg:justify-end">
            {work.repo && (
              <a
                href={work.repo}
                target="_blank"
                rel="noopener noreferrer"
                className="border-ink hover:bg-ink hover:text-paper rounded-full border px-6 py-3 text-sm font-semibold uppercase transition-colors"
              >
                {t.viewCode} ↗
              </a>
            )}
            <a
              href={work.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-tone-950 text-tone-100 hover:bg-tone-700 dark:bg-tone-50 dark:text-tone-900 dark:hover:bg-red dark:hover:text-white rounded-full px-6 py-3 text-sm font-semibold uppercase transition-colors"
            >
              {t.visit} ↗
            </a>
          </div>
        </header>

        <section aria-label={t.preview} className="mt-10">
          <div className="flex-center bg-red relative overflow-clip rounded-[var(--radius-cam)] p-[6%]">
            <ViewTransition name={`work-screen-${work.slug}`} share="morph" default="none">
              <ScreenCard
                url={work.url}
                cover={workCover(work)}
                video={work.video || undefined}
                label={`${work.name} — ${t.preview}`}
                className="w-full max-w-5xl"
              />
            </ViewTransition>
          </div>
        </section>

        {work.results && work.results.length > 0 && (
          <section aria-labelledby="results" className="bg-ink text-paper mt-6 rounded-[var(--radius-cam)] p-8 md:p-12">
            <h2 id="results" className="text-night-muted font-mono text-sm uppercase">
              ( {t.results} )
            </h2>
            <dl className="mt-6 grid gap-8 sm:grid-cols-3">
              {work.results.map((r) => (
                <div key={r.label} className="border-night-line border-t pt-4">
                  <dd dir="ltr" className="font-display text-mustard text-start text-5xl leading-none font-semibold lg:text-7xl">
                    {r.value}
                  </dd>
                  <dt className="text-tone-300 mt-3 text-base">{r.label}</dt>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section className="mt-16 grid grid-cols-12 gap-y-12 md:gap-x-10">
          <dl className="col-span-full space-y-6 md:col-span-4">
            {details.map((d) => (
              <div key={d.label} className="border-line border-t pt-3">
                <dt className="text-tone-500 text-sm font-bold uppercase">{d.label}</dt>
                <dd className="heading-6 mt-1 font-medium">{d.value}</dd>
              </div>
            ))}
            <div className="border-line border-t pt-3">
              <dt className="text-tone-500 text-sm font-bold uppercase">{t.stack}</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {work.tags.map((tag) => (
                  <span key={tag} className="border-tone-400 rounded-full border px-3 py-1 text-sm">
                    {tag}
                  </span>
                ))}
              </dd>
            </div>
            {work.lighthouse && (
              <div className="bg-teal rounded-[var(--radius-card)] p-5 text-white">
                <dt className="text-sm font-bold uppercase">{t.lighthouse}</dt>
                <dd className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {(
                    [
                      [t.accessibility, work.lighthouse.accessibility],
                      [t.bestPractices, work.lighthouse.bestPractices],
                      [t.seo, work.lighthouse.seo],
                    ] as const
                  ).map(([label, score]) => (
                    <span key={label} className="rounded-[var(--radius-sm,8px)] bg-white/10 px-2 py-3">
                      <span className="font-display block text-3xl leading-none font-semibold">{score}</span>
                      <span className="mt-1 block text-[0.7rem] leading-tight text-white/80">{label}</span>
                    </span>
                  ))}
                </dd>
                <p className="mt-3 font-mono text-[0.7rem] text-white/70">
                  {t.lighthouseNote} · <span dir="ltr">{work.lighthouse.measured}</span>
                </p>
              </div>
            )}
          </dl>

          <div className="col-span-full space-y-10 md:col-span-7 md:col-start-6">
            <div>
              <h2 className="heading-6 text-tone-500 font-bold uppercase">( {t.overview} )</h2>
              <p className="heading-4 mt-3 leading-snug font-medium text-balance">{work.summary}</p>
            </div>
            {work.challenge && (
              <div>
                <h2 className="heading-6 text-tone-500 font-bold uppercase">( {t.challenge} )</h2>
                <p className="heading-6 mt-3 leading-relaxed">{work.challenge}</p>
              </div>
            )}
            {work.solution && (
              <div>
                <h2 className="heading-6 text-tone-500 font-bold uppercase">( {t.solution} )</h2>
                <p className="heading-6 mt-3 leading-relaxed">{work.solution}</p>
              </div>
            )}
            {work.highlights && work.highlights.length > 0 && (
              <div>
                <h2 className="heading-6 text-tone-500 font-bold uppercase">( {t.highlights} )</h2>
                <ul className="mt-3 space-y-2">
                  {work.highlights.map((h) => (
                    <li key={h} className="heading-6 border-line border-b pb-2">
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {work.learned && work.learned.length > 0 && (
              <div>
                <h2 className="heading-6 text-tone-500 font-bold uppercase">( {t.learned} )</h2>
                <ul className="mt-3 space-y-2">
                  {work.learned.map((l) => (
                    <li key={l} className="heading-6 flex gap-3">
                      <span aria-hidden="true" className="text-red">
                        ✦
                      </span>
                      {l}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {work.gallery && work.gallery.length > 0 && (
          <section aria-labelledby="screens" className="mt-20">
            <h2 id="screens" className="heading-6 text-tone-500 mb-6 font-bold uppercase">
              ( {t.screens} )
            </h2>
            <Gallery name={work.name} url={work.url} shots={work.gallery} />
          </section>
        )}

        <NextLink
          href={localePath(locale, `/work/${next.slug}`)}
          className="group bg-tone-950 text-tone-100 dark:bg-red mt-24 mb-10 block rounded-2xl p-8 transition-colors md:p-14 dark:text-white dark:hover:bg-red-glow"
        >
          <p className="heading-6 text-tone-400 font-mono uppercase dark:text-white/80">
            {t.next} {ui.arrow}
          </p>
          <p className="heading-1-alt mt-3 leading-none font-semibold transition-transform duration-500 group-hover:translate-x-4 rtl:group-hover:-translate-x-4">
            {next.name}
          </p>
        </NextLink>
      </main>
      <Footer />
    </div>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/design/Footer';
import { WatchedMarks } from '@/components/content/Watched';
import { getRoadmap, getRoadmaps } from '@/lib/content/live';
import { counts, isOut, outEpisodes, pick } from '@/lib/content/view';
import { getDict, localePath, type Locale } from '@/lib/dict';
import { buildMetadata } from '@/lib/metadata';

export async function roadmapSlugs() {
  return (await getRoadmaps()).map((r) => ({ roadmap: r.slug }));
}

export async function roadmapMetadata(locale: Locale, slug: string): Promise<Metadata> {
  const r = await getRoadmap(slug);
  if (!r) return {};
  const { ui } = getDict(locale);
  const title = pick(locale, r.titleEn, r.titleAr).text;
  return buildMetadata(locale, `/content/${r.slug}`, {
    title: ui.content.roadmapMeta(title),
    description: pick(locale, r.summaryEn, r.summaryAr).text || ui.content.roadmapsIntro,
  });
}

const dot = { red: 'bg-red', teal: 'bg-teal', mustard: 'bg-mustard' } as const;

export async function RoadmapPage({ locale, slug }: { locale: Locale; slug: string }) {
  const r = await getRoadmap(slug);
  if (!r) notFound();
  const { site, ui } = getDict(locale);
  const t = ui.content;
  const c = counts(r);
  const title = pick(locale, r.titleEn, r.titleAr);
  const summary = pick(locale, r.summaryEn, r.summaryAr);
  const color = dot[r.color as keyof typeof dot] ?? dot.teal;
  const href = (p: string) => localePath(locale, p);

  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t.label, item: `${site.url}${href('/content')}` },
      { '@type': 'ListItem', position: 2, name: title.text, item: `${site.url}${href(`/content/${r.slug}`)}` },
    ],
  };
  const seconds = outEpisodes(r).reduce((n, e) => n + (e.durationSec ?? 0), 0);
  // The roadmap as a free course: taught in Arabic on YouTube, at your own pace.
  const course = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: title.text,
    description: summary.text || title.text,
    url: `${site.url}${href(`/content/${r.slug}`)}`,
    inLanguage: 'ar',
    isAccessibleForFree: true,
    provider: { '@type': 'Person', name: site.name, url: site.url },
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', category: 'Free' },
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'Online',
      // How long the videos out so far run, when YouTube gave their length.
      ...(seconds ? { courseWorkload: `PT${Math.floor(seconds / 3600)}H${Math.round((seconds % 3600) / 60)}M` } : {}),
    },
  };

  return (
    <div id="app" className="relative min-h-full">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([crumbs, course]).replace(/</g, '\\u003c') }} />
      <main className="common-padding! pt-28! md:pt-36!">
        <Link href={href('/content')} className="text-ink-muted inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
          <span aria-hidden className="rtl:-scale-x-100">←</span> {t.back}
        </Link>

        <header className="border-line mt-4 border-b pb-10">
          <p className="text-ink-muted font-mono text-xs uppercase">
            {t.kinds[r.kind as keyof typeof t.kinds] ?? r.kind} · {c.topics} {t.topics} · {c.out ? t.outOf(c.out, c.episodes) : t.comingSoon}
          </p>
          <h1 lang={title.lang} className="heading-1 mt-3 leading-[0.95] font-semibold">
            {title.text}
          </h1>
          {summary.text && (
            <p lang={summary.lang} className="heading-6 mt-5 max-w-2xl leading-relaxed">
              {summary.text}
            </p>
          )}
          {r.playlistUrl && (
            <a href={r.playlistUrl} target="_blank" rel="noopener noreferrer" className="bg-red text-on-red mt-6 inline-flex min-h-12 items-center rounded-full px-6 font-semibold">
              {t.playlist} ↗
            </a>
          )}
        </header>

        {/* The path: a line down the start side, one stop per topic. */}
        <ol className="relative mt-10 mb-20 space-y-8 before:absolute before:inset-y-2 before:start-[0.9rem] before:w-0.5 before:bg-line md:space-y-10">
          {r.nodes.map((n, i) => {
            const nt = pick(locale, n.titleEn, n.titleAr);
            const ns = pick(locale, n.summaryEn, n.summaryAr);
            const anyOut = n.episodes.some(isOut);
            return (
              <li key={n.id} id={n.slug} className="relative ps-12">
                <span
                  aria-hidden
                  className={`absolute start-0 top-0 grid size-8 place-items-center rounded-full font-mono text-xs font-semibold ${anyOut ? `${color} text-white` : 'bg-paper-raised border-line border'}`}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h2 lang={nt.lang} className="heading-4 leading-tight font-semibold">
                  {nt.text}
                </h2>
                {ns.text && (
                  <p lang={ns.lang} className="text-ink-muted mt-1 text-sm leading-relaxed">
                    {ns.text}
                  </p>
                )}
                {n.episodes.length === 0 ? (
                  <p className="bg-mustard-soft text-ink mt-3 inline-block rounded-full px-3 py-1 font-mono text-xs">{t.stages.planned}</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {n.episodes.map((e) => {
                      const et = pick(locale, e.titleEn, e.titleAr);
                      return isOut(e) ? (
                        <li key={e.id} data-episode={e.id} className="group">
                          <Link
                            href={href(`/content/${r.slug}/${e.slug}`)}
                            className="bg-paper-raised border-line flex min-h-12 items-center justify-between gap-3 rounded-xl border px-4 py-2 mouse:hover:border-ink"
                          >
                            <span lang={et.lang} className="font-semibold">
                              <span aria-hidden className="text-red me-2">▶</span>
                              {et.text}
                            </span>
                            <span className="text-teal-ink hidden shrink-0 font-mono text-xs group-data-[watched=true]:inline">✓ {t.watched}</span>
                          </Link>
                        </li>
                      ) : (
                        <li key={e.id} className="text-ink-muted flex min-h-10 items-center justify-between gap-3 px-4 text-sm">
                          <span lang={et.lang}>{et.text}</span>
                          <span className="shrink-0 font-mono text-xs">{t.stages[e.stage as keyof typeof t.stages] ?? ''}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
        <WatchedMarks />
      </main>
      <Footer />
    </div>
  );
}

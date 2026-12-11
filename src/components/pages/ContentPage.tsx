import type { Metadata } from 'next';
import { Button } from '@/components/common/Button';
import { Footer } from '@/components/design/Footer';
import { LifeGrid } from '@/components/design/LifeGrid';
import { RHMark } from '@/components/design/RHMark';
import Link from 'next/link';
import { ContinueCard } from '@/components/content/Watched';
import { getRoadmaps } from '@/lib/content/live';
import { counts, isOut, pick, thumb } from '@/lib/content/view';
import { getDict, localePath, type Locale } from '@/lib/dict';
import { buildMetadata } from '@/lib/metadata';

export function contentMetadata(locale: Locale): Metadata {
  const { ui } = getDict(locale);
  return buildMetadata(locale, '/content', {
    title: ui.meta.contentTitle,
    description: ui.meta.contentDescription,
  });
}

const pillarStyles = {
  red: 'bg-red text-on-red',
  teal: 'bg-teal text-white',
  mustard: 'bg-mustard text-ink',
} as const;

export async function ContentPage({ locale }: { locale: Locale }) {
  const { pillars, site, socialLinks, ui } = getDict(locale);
  const roadmaps = await getRoadmaps();
  const latest = roadmaps
    .flatMap((r) => r.nodes.flatMap((n) => n.episodes.filter(isOut).map((e) => ({ e, r }))))
    .sort((a, b) => (b.e.publishedAt ?? '').localeCompare(a.e.publishedAt ?? ''))[0];
  const t = ui.content;
  const isAr = locale === 'ar';
  const channels = socialLinks.filter((l) =>
    ['YouTube', 'Instagram', 'TikTok', 'LinkedIn'].includes(l.label),
  );

  return (
    <div id="app" className="relative min-h-full">
      <main className="common-padding! pt-28! md:pt-36!">
        {/* Intro */}
        <header className="border-line grid grid-cols-12 gap-y-8 border-b pb-12">
          <div className="col-span-full lg:col-span-8">
            <p className="text-ink-muted font-mono text-sm uppercase">( {t.label} ) — Code with Rashad</p>
            <h1 className="heading-1 mt-4 leading-[0.92] font-semibold">{t.title}</h1>
          </div>
          <div className="col-span-full flex flex-col justify-between gap-8 lg:col-span-4">
            {/* Channel card */}
            <a
              href={site.youtube}
              data-cursor="watch"
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-teal relative block overflow-hidden rounded-[var(--radius-cam)] p-6 text-white shadow-[var(--shadow-card)]"
            >
              <LifeGrid
                theme="ink"
                liveOpacity={0.45}
                density={0.22}
                fps={5}
                className="pointer-events-none absolute inset-0 size-full opacity-70"
              />
              <div className="relative flex items-center gap-4">
                <span className="bg-paper grid size-16 shrink-0 place-items-center rounded-full">
                  <RHMark className="size-9" />
                </span>
                <div dir="ltr" className="text-start">
                  <p className="font-display text-xl leading-tight font-semibold">Code with Rashad</p>
                  <p className="font-mono text-sm text-white/80">@code-with-rashad</p>
                </div>
              </div>
              <div className="relative mt-10 flex items-end justify-between gap-4">
                <p className="font-mono text-xs tracking-wider text-white/80 uppercase">
                  YouTube · TikTok · Instagram
                </p>
                <span className="bg-red text-on-red grid size-12 place-items-center rounded-full text-xl transition-transform group-hover:scale-110">
                  ▶
                </span>
              </div>
            </a>
            <p className="heading-6 leading-relaxed">{t.intro}</p>
            <div className="flex flex-wrap gap-2">
              <Button label={t.channelCta} url={site.youtube} variant="red" />
            </div>
          </div>
        </header>

        {/* Pillars */}
        <section aria-labelledby="pillars" className="mt-16">
          <h2 id="pillars" className="heading-6 text-ink-muted uppercase">
            ( {t.posts} )
          </h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {pillars.map((p, i) => (
              <li
                key={p.key}
                className={`${pillarStyles[p.color]} flex min-h-64 flex-col justify-between rounded-[var(--radius-card)] p-7`}
              >
                <span className="font-display text-5xl leading-none font-semibold">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="heading-3 leading-tight font-semibold">{p.title}</h3>
                  <p lang={isAr ? 'en' : 'ar'} dir={isAr ? 'ltr' : 'rtl'} className="font-display mt-1 text-xl">
                    {p.subtitle}
                  </p>
                  <p className="mt-4 text-base leading-relaxed opacity-90">{p.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <ContinueCard label={t.continue} />

        {/* Latest video */}
        {latest && (
          <section aria-labelledby="latest" className="mt-16">
            <h2 id="latest" className="heading-6 text-ink-muted uppercase">
              ( {t.latest} )
            </h2>
            <Link
              href={localePath(locale, `/content/${latest.r.slug}/${latest.e.slug}`)}
              className="group mt-6 grid gap-5 md:grid-cols-[minmax(0,26rem)_1fr] md:items-center"
            >
              <span className="bg-night relative block aspect-video overflow-hidden rounded-[var(--radius-card)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- YouTube thumbnail */}
                <img src={thumb(latest.e.youtubeId!)} alt="" loading="lazy" className="size-full object-cover" />
                <span className="bg-red text-on-red absolute inset-0 m-auto grid size-14 place-items-center rounded-full">▶</span>
              </span>
              <span>
                <span className="text-ink-muted font-mono text-xs uppercase">{pick(locale, latest.r.titleEn, latest.r.titleAr).text}</span>
                <span lang={pick(locale, latest.e.titleEn, latest.e.titleAr).lang} className="heading-4 mt-2 block font-semibold underline-offset-4 mouse:group-hover:underline">
                  {pick(locale, latest.e.titleEn, latest.e.titleAr).text}
                </span>
              </span>
            </Link>
          </section>
        )}

        {/* Roadmaps */}
        <section aria-labelledby="roadmaps" className="mt-24">
          <h2 id="roadmaps" className="heading-2 leading-tight font-semibold">
            {t.roadmaps}
          </h2>
          <p className="text-ink-muted mt-3 max-w-2xl text-base leading-relaxed">{t.roadmapsIntro}</p>
          {roadmaps.length === 0 ? (
            <p className="bg-mustard-soft mt-8 inline-block rounded-full px-4 py-2 text-sm">{t.empty}</p>
          ) : (
            <>
              <ul className="swipe-row mt-4 md:mx-0 md:mt-8 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:p-0 lg:grid-cols-3">
                {roadmaps.map((r) => {
                  const c = counts(r);
                  const title = pick(locale, r.titleEn, r.titleAr);
                  const summary = pick(locale, r.summaryEn, r.summaryAr);
                  return (
                    <li key={r.id} className="w-[82%] shrink-0 snap-start md:w-auto">
                      <Link
                        href={localePath(locale, `/content/${r.slug}`)}
                        className={`${pillarStyles[r.color as keyof typeof pillarStyles] ?? pillarStyles.teal} flex h-full min-h-64 flex-col justify-between gap-6 rounded-[var(--radius-card)] p-6`}
                      >
                        <span className="font-mono text-xs uppercase opacity-90">
                          {t.kinds[r.kind as keyof typeof t.kinds] ?? r.kind} · {c.topics} {t.topics}
                        </span>
                        <span>
                          <span lang={title.lang} className="heading-3 block leading-tight font-semibold">{title.text}</span>
                          {summary.text && <span lang={summary.lang} className="mt-3 line-clamp-3 block text-sm leading-relaxed opacity-90">{summary.text}</span>}
                        </span>
                        <span>
                          <span className="block font-mono text-xs">{c.out ? t.outOf(c.out, c.episodes) : t.comingSoon}</span>
                          <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-black/15">
                            <span className="block h-full rounded-full bg-current" style={{ width: `${c.episodes ? Math.round((c.out / c.episodes) * 100) : 0}%` }} />
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {roadmaps.length > 1 && <p className="text-ink-muted mt-3 text-sm md:hidden">{ui.testimonials.swipe} →</p>}
            </>
          )}
        </section>

        {/* Channels */}
        <section aria-labelledby="channels" className="mt-24 mb-16">
          <h2 id="channels" className="heading-6 text-ink-muted uppercase">
            ( {t.follow} )
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {channels.map((c) => (
              <li key={c.label}>
                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-paper-raised border-line hover:border-ink group flex items-center justify-between rounded-[var(--radius-card)] border p-6 transition-colors"
                >
                  <span className="heading-4 font-display font-semibold">{c.label}</span>
                  <span className="text-red-ink transition-transform group-hover:translate-x-1">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </div>
  );
}

import type { Metadata } from 'next';
import { Button } from '@/components/common/Button';
import { Footer } from '@/components/design/Footer';
import { LifeGrid } from '@/components/design/LifeGrid';
import { RHMark } from '@/components/design/RHMark';
import { getDict, type Locale } from '@/lib/dict';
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

export function ContentPage({ locale }: { locale: Locale }) {
  const { course, pillars, site, socialLinks, ui } = getDict(locale);
  const t = ui.content;
  const isAr = locale === 'ar';
  const totalVideos = course.sections.reduce((n, s) => n + s.videos, 0);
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

        {/* Course */}
        <section aria-labelledby="course" className="mt-24 grid grid-cols-12 gap-y-10 md:gap-x-10">
          <div className="col-span-full md:col-span-5">
            <p className="text-teal-ink font-mono text-sm uppercase">{t.courseLabel}</p>
            <h2 id="course" lang="ar" dir="rtl" className="heading-2 mt-3 text-start leading-tight font-semibold">
              {course.title}
            </h2>
            <p lang="en" dir="ltr" className="heading-5 font-display mt-1 text-start">
              {course.titleEn}
            </p>
            <p className="text-ink-muted mt-6 text-base leading-relaxed">{course.summary}</p>
            <p className="mt-6 font-mono text-sm">
              {totalVideos} {t.videos} · {course.sections.length} {t.sections} ·{' '}
              {course.playlistUrl ? (
                <a href={course.playlistUrl} target="_blank" rel="noopener noreferrer" className="text-red-ink underline underline-offset-4">
                  {t.playlist} ↗
                </a>
              ) : (
                <span className="bg-mustard-soft px-1.5">{t.soon}</span>
              )}
            </p>
            <div className="bg-teal mt-8 overflow-hidden rounded-[var(--radius-card)] p-4">
              <LifeGrid theme="ink" liveOpacity={0.9} density={0.25} fps={5} className="h-40 w-full" />
            </div>
          </div>

          <ol className="col-span-full md:col-span-7">
            {course.sections.map((s, i) => (
              <li
                key={s.en}
                className="border-line flex items-center justify-between gap-6 border-b py-5 first:border-t"
              >
                <div className="flex items-baseline gap-5">
                  <span className="text-teal-ink font-mono text-sm">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <p lang="ar" className="font-display text-2xl leading-tight font-semibold">
                      {s.name}
                    </p>
                    <p lang="en" className="text-ink-muted text-sm">
                      {s.en}
                    </p>
                  </div>
                </div>
                <span className="bg-teal-soft text-teal-ink shrink-0 rounded-full px-3 py-1 font-mono text-xs">
                  {s.videos} {t.videos}
                </span>
              </li>
            ))}
          </ol>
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

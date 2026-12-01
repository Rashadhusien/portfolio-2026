import type { Metadata } from 'next';
import { Button } from '@/components/common/Button';
import { Footer } from '@/components/design/Footer';
import { LifeGrid } from '@/components/design/LifeGrid';
import { course, pillars, site, socialLinks } from '@/lib/data';

export const metadata: Metadata = {
  title: `Content — Code with Rashad | ${site.name}`,
  description:
    'Videos, shorts and courses by Rashad Hussein: building real projects in public, and code × biology in Arabic.',
  alternates: { canonical: '/content' },
};

const pillarStyles = {
  red: 'bg-red text-on-red',
  teal: 'bg-teal text-white',
  mustard: 'bg-mustard text-ink',
} as const;

const channels = socialLinks.filter((l) =>
  ['YouTube', 'Instagram', 'TikTok', 'LinkedIn'].includes(l.label),
);

export default function ContentPage() {
  const totalVideos = course.sections.reduce((n, s) => n + s.videos, 0);

  return (
    <div id="app" className="relative min-h-full">
      <main className="common-padding! pt-28! md:pt-36!">
        {/* Intro */}
        <header className="border-line grid grid-cols-12 gap-y-8 border-b pb-12">
          <div className="col-span-full lg:col-span-8">
            <p className="text-ink-muted font-mono text-sm uppercase">( Content ) — Code with Rashad</p>
            <h1 className="heading-1 mt-4 leading-[0.92] font-semibold">
              Learn what&apos;s done at work, not just in courses.
            </h1>
          </div>
          <div className="col-span-full flex flex-col justify-end gap-6 lg:col-span-4">
            <p className="heading-6 leading-relaxed">
              I share the projects I build and what I&apos;m learning in bioinformatics, in
              simple Egyptian Arabic. Technical terms stay in English.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button label="YouTube channel" url={site.youtube} variant="red" />
            </div>
          </div>
        </header>

        {/* Pillars */}
        <section aria-labelledby="pillars" className="mt-16">
          <h2 id="pillars" className="heading-6 text-ink-muted uppercase">
            ( What I post )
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
                  <p lang="ar" dir="rtl" className="font-display mt-1 text-xl">
                    {p.titleAr}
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
            <p className="text-teal-ink font-mono text-sm uppercase">Course · Code × Biology</p>
            <h2 id="course" lang="ar" dir="rtl" className="heading-2 mt-3 text-start leading-tight font-semibold md:text-left">
              {course.title}
            </h2>
            <p className="heading-5 font-display mt-1">{course.titleEn}</p>
            <p className="text-ink-muted mt-6 text-base leading-relaxed">{course.summary}</p>
            <p className="mt-6 font-mono text-sm">
              {totalVideos} videos · {course.sections.length} sections ·{' '}
              {course.playlistUrl ? (
                <a href={course.playlistUrl} target="_blank" rel="noopener noreferrer" className="text-red-ink underline underline-offset-4">
                  watch the playlist ↗
                </a>
              ) : (
                <span className="bg-mustard-soft px-1.5">first episodes coming soon</span>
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
                    <p lang="ar" dir="rtl" className="font-display text-2xl leading-tight font-semibold">
                      {s.name}
                    </p>
                    <p className="text-ink-muted text-sm">{s.en}</p>
                  </div>
                </div>
                <span className="bg-teal-soft text-teal-ink shrink-0 rounded-full px-3 py-1 font-mono text-xs">
                  {s.videos} videos
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* Channels */}
        <section aria-labelledby="channels" className="mt-24 mb-16">
          <h2 id="channels" className="heading-6 text-ink-muted uppercase">
            ( Follow along )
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

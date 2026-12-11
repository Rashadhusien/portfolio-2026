import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/design/Footer';
import { WatchedButton } from '@/components/content/Watched';
import { YouTubeFacade } from '@/components/content/YouTubeFacade';
import { getLesson, getRoadmap, getRoadmaps } from '@/lib/content/live';
import { renderMarkdown } from '@/lib/markdown/render';
import { outEpisodes, pick, thumb } from '@/lib/content/view';
import { getDict, localePath, type Locale } from '@/lib/dict';
import { buildMetadata } from '@/lib/metadata';

export async function episodeSlugs() {
  return (await getRoadmaps()).flatMap((r) => outEpisodes(r).map((e) => ({ roadmap: r.slug, episode: e.slug })));
}

async function find(roadmap: string, episode: string) {
  const r = await getRoadmap(roadmap);
  if (!r) return null;
  const list = outEpisodes(r);
  const i = list.findIndex((e) => e.slug === episode);
  return i < 0 ? null : { r, list, i, e: list[i] };
}

export async function episodeMetadata(locale: Locale, roadmap: string, episode: string): Promise<Metadata> {
  const f = await find(roadmap, episode);
  if (!f) return {};
  const title = pick(locale, f.e.titleEn, f.e.titleAr).text;
  const rt = pick(locale, f.r.titleEn, f.r.titleAr).text;
  const meta = buildMetadata(locale, `/content/${f.r.slug}/${f.e.slug}`, {
    title: `${title} · ${rt}`,
    description: pick(locale, f.e.summaryEn, f.e.summaryAr).text.slice(0, 160) || rt,
  });
  return { ...meta, openGraph: { ...meta.openGraph, images: [{ url: thumb(f.e.youtubeId!), width: 480, height: 360 }] } };
}

export async function EpisodePage({ locale, roadmap, episode }: { locale: Locale; roadmap: string; episode: string }) {
  const f = await find(roadmap, episode);
  if (!f) notFound();
  const { r, list, i, e } = f;
  const { site, ui } = getDict(locale);
  const t = ui.content;
  const href = (p: string) => localePath(locale, p);
  const title = pick(locale, e.titleEn, e.titleAr);
  const summary = pick(locale, e.summaryEn, e.summaryAr);
  const rt = pick(locale, r.titleEn, r.titleAr);
  const nt = pick(locale, e.node.titleEn, e.node.titleAr);
  // "Part 2 of 5" only for topics split into parts (series), not for course sections.
  const parts = e.node.episodes.some((x) => x.part > 1) ? e.node.episodes.length : 0;
  const prev = list[i - 1];
  const next = list[i + 1];
  const lessons = await getLesson(e.id);
  const lesson = pick(locale, lessons.en, lessons.ar);
  const lessonBody = lesson.text ? await renderMarkdown(lesson.text) : null;
  const url = `${site.url}${href(`/content/${r.slug}/${e.slug}`)}`;

  const ld = [
    e.publishedAt && {
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: title.text,
      description: summary.text || rt.text,
      thumbnailUrl: thumb(e.youtubeId!),
      uploadDate: e.publishedAt,
      embedUrl: `https://www.youtube-nocookie.com/embed/${e.youtubeId}`,
      ...(e.durationSec ? { duration: `PT${Math.floor(e.durationSec / 60)}M${e.durationSec % 60}S` } : {}),
      inLanguage: 'ar',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.label, item: `${site.url}${href('/content')}` },
        { '@type': 'ListItem', position: 2, name: rt.text, item: `${site.url}${href(`/content/${r.slug}`)}` },
        { '@type': 'ListItem', position: 3, name: title.text, item: url },
      ],
    },
  ].filter(Boolean);

  const navLink = (ep: typeof prev, label: string, side: 'prev' | 'next') => {
    if (!ep) return <span />;
    const et = pick(locale, ep.titleEn, ep.titleAr);
    return (
      <Link
        href={href(`/content/${r.slug}/${ep.slug}`)}
        className={`border-line flex min-h-16 flex-col justify-center rounded-xl border px-4 py-3 mouse:hover:border-ink ${side === 'next' ? 'text-end' : ''}`}
      >
        <span className="text-ink-muted font-mono text-xs uppercase">{label}</span>
        <span lang={et.lang} className="line-clamp-2 font-semibold">
          {et.text}
        </span>
      </Link>
    );
  };

  return (
    <div id="app" className="relative min-h-full">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <main className="common-padding! pt-28! md:pt-36!">
        <nav aria-label="Breadcrumb" className="text-ink-muted flex flex-wrap items-center gap-x-2 text-sm font-semibold">
          <Link href={href('/content')} className="inline-flex min-h-11 items-center">
            {t.label}
          </Link>
          <span aria-hidden>/</span>
          <Link href={href(`/content/${r.slug}#${e.node.slug}`)} lang={rt.lang} className="inline-flex min-h-11 items-center">
            {rt.text}
          </Link>
        </nav>

        <div className="mx-auto mt-4 max-w-4xl">
          <p className="text-ink-muted font-mono text-xs uppercase">
            <span lang={nt.lang}>{nt.text}</span>
            {parts > 1 && <> · {t.part(e.part, parts)}</>}
          </p>
          <h1 lang={title.lang} className="heading-2 mt-2 leading-tight font-semibold">
            {title.text}
          </h1>

          <div className="mt-6">
            <YouTubeFacade id={e.youtubeId!} title={title.text} playLabel={t.play} vertical={e.format === 'short'} />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <WatchedButton id={e.id} last={{ href: href(`/content/${r.slug}/${e.slug}`), title: title.text, roadmap: rt.text }} labels={{ mark: t.markWatched, unmark: t.unmark }} />
            <a href={`https://www.youtube.com/watch?v=${e.youtubeId}`} target="_blank" rel="noopener noreferrer" className="text-red-ink inline-flex min-h-12 items-center px-2 font-semibold underline underline-offset-4">
              {t.watchOnYoutube} ↗
            </a>
          </div>

          {summary.text && (
            <div lang={summary.lang} className="mt-8 space-y-4 text-base leading-relaxed">
              {summary.text.split(/\n{2,}/).map((p, k) => (
                <p key={k}>{p}</p>
              ))}
            </div>
          )}

          {lessonBody && (
            <article aria-labelledby="lesson-title" className="border-line mt-12 border-t pt-8">
              <h2 id="lesson-title" className="text-ink-muted font-mono text-xs uppercase">
                {t.lesson}
              </h2>
              {lesson.lang !== locale && <p className="text-ink-muted mt-2 text-sm">{t.lessonOtherLang}</p>}
              <div lang={lesson.lang} dir={lesson.lang === 'ar' ? 'rtl' : 'ltr'} className="post-body mx-auto mt-2 max-w-3xl">
                {lessonBody}
              </div>
            </article>
          )}

          <nav aria-label={t.roadmaps} className="mt-12 mb-20 grid grid-cols-2 gap-3">
            {navLink(prev, t.prev, 'prev')}
            {navLink(next, t.next, 'next')}
          </nav>
        </div>
      </main>
      <Footer />
    </div>
  );
}

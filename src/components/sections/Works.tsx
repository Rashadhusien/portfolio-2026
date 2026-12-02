'use client';

import { useEffect, useRef, ViewTransition } from 'react';
import NextLink from 'next/link';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { SplitText } from '@/components/SplitText';
import { ScreenCard } from '@/components/design/ScreenCard';
import { animateSplitText } from '@/lib/animations';
import type { Work } from '@/lib/data';
import { useDict } from '@/lib/i18n-client';
import { saveData } from '@/lib/media';

const pad = (n: number) => String(n).padStart(2, '0');

function Tags({ work, dark = false }: { work: Work; dark?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {work.tags.map((tag) => (
        <li
          key={tag}
          className={`rounded-full border px-3 py-1 font-mono text-xs ${
            dark ? 'border-white/30 text-white/85' : 'border-line text-ink-muted'
          }`}
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}

export function Works() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const cursorTl = useRef<gsap.core.Timeline | null>(null);
  const { works, ui, href } = useDict();
  const t = ui.works;
  const [featured, ...rest] = works;

  useGSAP(
    () => {
      const cursor = document.getElementById('cursor');
      const inner = document.getElementById('inner');
      if (cursor && inner) {
        cursorTl.current = gsap
          .timeline({ defaults: { duration: 0.25 } })
          .to([cursor, inner], { scale: 1, opacity: 1 })
          .paused(true);
      }

      animateSplitText('#selectedWorks .letters', '#selected-works-text', 0.7, 0.01, 0);

      gsap.utils.toArray<HTMLElement>('.work-card').forEach((card) => {
        gsap.from(card, {
          y: 70,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 85%', once: true },
        });
      });
    },
    { scope: sectionRef },
  );

  const showCursor = () => cursorTl.current?.play();
  const hideCursor = () => cursorTl.current?.reverse();

  // Play videos only while visible; pause them when off-screen.
  useEffect(() => {
    // Data saver: keep the posters, don't stream the previews.
    if (saveData()) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) video.play().catch(() => {});
          else video.pause();
        });
      },
      { threshold: 0.4 },
    );
    videoRefs.current.forEach((video) => video && observer.observe(video));
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="works" className="common-padding! relative pt-[8%]! pb-[6%]!">
      <div className="border-line grid grid-cols-12 gap-y-6 border-b pb-10">
        <h2 className="sr-only">{t.srTitle}</h2>
        <SplitText
          id="selectedWorks"
          text={t.title}
          isFancyFont
          ariaHidden
          className="font-display col-span-full text-[clamp(3rem,6.2vw,7.5rem)] leading-[0.95] font-semibold tracking-[-0.02em] lg:col-span-8"
        />
        <div
          id="selected-works-text"
          className="col-span-full flex flex-col justify-end gap-3 opacity-0 lg:col-span-4"
        >
          <p className="heading-6 text-ink-muted uppercase">
            ( <span className="text-red-ink">{pad(works.length)}</span> {t.label} )
          </p>
          <p className="heading-5 leading-snug text-balance">
            {t.intro}
          </p>
        </div>
      </div>

      <div onMouseEnter={showCursor} onMouseLeave={hideCursor}>
        {/* Featured project */}
        <article className="work-card mt-12">
          <NextLink
            href={href(`/work/${featured.slug}`)}
            aria-label={`${featured.name} — ${t.caseAria}`}
            className="group bg-red text-on-red grid grid-cols-12 items-center gap-y-8 overflow-hidden rounded-[var(--radius-cam)] p-6 md:p-10 lg:gap-x-10"
          >
            <div className="col-span-full lg:col-span-7">
              <ViewTransition name={`work-screen-${featured.slug}`} share="morph" default="none">
              <ScreenCard
                url={featured.url}
                video={featured.video}
                label={`${featured.name} — ${t.preview}`}
                videoRef={(el) => {
                  videoRefs.current[0] = el;
                }}
                className="w-full transition-transform duration-700 group-hover:-rotate-1 group-hover:scale-[1.02]"
              />
              </ViewTransition>
            </div>
            <div className="col-span-full flex flex-col gap-5 lg:col-span-5">
              <p className="flex items-center gap-3 font-mono text-sm text-white/80 uppercase">
                <span dir="ltr">01 / {pad(works.length)}</span>
                <span className="h-px flex-1 bg-white/30" />
                <span>{featured.year}</span>
              </p>
              <ViewTransition name={`work-title-${featured.slug}`} share="morph" default="none">
                <h3 className="heading-2 leading-[1.02] font-semibold">{featured.name}</h3>
              </ViewTransition>
              <p className="font-mono text-xs tracking-wider text-white/80 uppercase">{featured.category}</p>
              <p className="text-base leading-relaxed text-white/90">{featured.summary}</p>
              <Tags work={featured} dark />
              <span className="bg-paper text-ink mt-2 inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold uppercase transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                {t.readCase} {ui.arrow}
              </span>
            </div>
          </NextLink>
        </article>

        {/* The rest */}
        <div className={`mt-6 grid gap-6 md:grid-cols-2 ${rest.length === 3 ? "lg:grid-cols-3" : ""}`}>
          {rest.map((work, i) => (
            <article key={work.slug} className="work-card">
              <NextLink
                href={href(`/work/${work.slug}`)}
                aria-label={`${work.name} — ${t.caseAria}`}
                className="group block"
              >
                <div className="bg-tone-200 group-hover:bg-ink rounded-[var(--radius-cam)] p-[6%] transition-colors duration-500">
                  <ViewTransition name={`work-screen-${work.slug}`} share="morph" default="none">
                  <ScreenCard
                    url={work.url}
                    video={work.video}
                    label={`${work.name} — ${t.preview}`}
                    videoRef={(el) => {
                      videoRefs.current[i + 1] = el;
                    }}
                    className="w-full transition-transform duration-700 group-hover:-rotate-1 group-hover:scale-[1.02]"
                  />
                  </ViewTransition>
                </div>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-ink-muted font-mono text-xs tracking-wider uppercase">
                      {pad(i + 2)} · {work.category}
                    </p>
                    <h3 className="heading-3 mt-1 leading-tight font-semibold">
                      {work.name}
                      <span className="text-red ms-2 inline-block transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                        {ui.arrow}
                      </span>
                    </h3>
                  </div>
                  <span className="text-ink-muted font-mono text-sm">{work.year}</span>
                </div>
                <div className="mt-3">
                  <Tags work={work} />
                </div>
              </NextLink>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

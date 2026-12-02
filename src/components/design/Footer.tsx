'use client';

import { useEffect, useRef, useState } from 'react';
import { MagneticEffect } from '@/components/MagneticEffect';
import { LifeGrid, type LifeGridController } from '@/components/design/LifeGrid';
import { Link } from '@/components/common/Link';
import { useDict } from '@/lib/i18n-client';
import { gotoSection } from '@/lib/functions';


// Brand red (orange) and teal (green) cells, with a little mustard.
const FOOTER_PALETTE = ['#DB3A2B', '#2A8275', '#DB3A2B', '#2A8275', '#E8B14A'];

const formatTime = (locale: string, timeZone?: string) =>
  new Intl.DateTimeFormat(locale, {
    numberingSystem: 'latn',
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date());

function useClock(locale: string, timeZone?: string) {
  const [time, setTime] = useState('');

  useEffect(() => {
    const tick = () => setTime(formatTime(locale, timeZone));
    const first = setTimeout(tick, 0);
    const interval = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, [locale, timeZone]);

  return time;
}

/** Only this tiny component re-renders every second, not the whole footer. */
function Clock({ locale, timeZone }: { locale: string; timeZone?: string }) {
  const time = useClock(locale, timeZone);
  return (
    <p className="heading-6" suppressHydrationWarning>
      {time}
    </p>
  );
}

// Words the footer grid writes, one after another (both languages on both sites).
const FOOTER_WORDS = ['RASHAD', 'رشاد حسين', '</code>', 'كود', 'code × bio', 'أهلاً', 'HELLO'];

const toolBtn =
  'border-ink/25 bg-paper/80 hover:bg-ink hover:text-paper rounded-full border px-3 py-1 font-mono text-xs uppercase backdrop-blur-sm transition-colors';

export function Footer() {
  const { navbarLinks, site, socialLinks, works, ui, href } = useDict();
  const t = ui.footer;
  const life = useRef<LifeGridController>(null);
  const [paused, setPaused] = useState(false);

  // Reduced motion: the grid starts still and only moves when someone presses Play.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(() => setPaused(true), 0);
  }, []);
  const footerSections = [
    { title: t.menu, links: navbarLinks.map((l) => ({ ...l, url: href(l.url) })) },
    { title: t.socials, links: socialLinks },
    { title: t.projects, links: works.map((w) => ({ label: w.name, url: w.url })) },
  ];

  return (
    <footer className="relative isolate flex flex-col items-center justify-center gap-20 overflow-hidden p-[2%] pb-40 md:pb-56">
      {/* Life grid living in the footer: strongest at the bottom, fading upwards */}
      {/* Life grid living in the footer: strongest at the bottom, fading upwards. Click to draw. */}
      <LifeGrid
        palette={FOOTER_PALETTE}
        liveOpacity={0.85}
        density={0.24}
        fps={4}
        words={FOOTER_WORDS}
        interactive
        paused={paused}
        controllerRef={life}
        className="footer-grid absolute inset-0 -z-10 size-full"
      />
      {/* Content lets clicks through to the grid except on its links and buttons. */}
      <div className="pointer-events-none grid w-full grid-cols-2 gap-y-10 text-base sm:gap-x-6 md:grid-cols-12 [&_a]:pointer-events-auto">
        {footerSections.map((section) => (
          <nav
            key={section.title}
            aria-label={section.title}
            className={`flex flex-col md:col-span-3 ${section.title === t.menu ? 'md:col-span-6' : ''}`}
          >
            <p className="heading-5 border-tone-400 w-full border-b pb-2 font-bold">
              {section.title}
            </p>
            <ul className="mt-2 space-y-1">
              {section.links.map((link) => (
                <li key={link.label} className="heading-6">
                  <Link
                    className="font-medium tracking-wider lowercase"
                    label={link.label}
                    url={link.url}
                  />
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="pointer-events-none grid w-full grid-cols-12 [&_a,&_button]:pointer-events-auto [&_p]:pointer-events-auto">
        <div className="col-span-7 place-content-center md:col-span-6">
          <p className="heading-4 sm:heading-2 leading-none font-bold">
            © {new Date().getFullYear()} {site.name} <br />
            {t.rights}
          </p>
        </div>

        <div className="col-span-5 place-content-center max-sm:place-content-end md:col-span-3">
          <p className="heading-6 font-bold uppercase">{t.myTime}</p>
          <Clock locale={ui.dateLocale} timeZone={site.timeZone} />
          <p className="heading-6 font-bold uppercase">{t.yourTime}</p>
          <Clock locale={ui.dateLocale} />
        </div>

        <div className="hidden md:col-span-2 md:col-start-11 md:block lg:col-span-1 lg:col-start-12">
          <MagneticEffect divId="scroll-to-top" textId="scroll-to-top-icon">
            <button
              type="button"
              onClick={() => gotoSection('#app')}
              id="scroll-to-top"
              aria-label={t.toTop}
              className="flex-center bg-ink text-paper size-20 cursor-pointer flex-col rounded-full"
            >
              <svg
                className="size-1/2"
                id="scroll-to-top-icon"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="none"
                aria-hidden="true"
              >
                <path d="M12 4L12 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M16.9998 8.99996C16.9998 8.99996 13.3174 4.00001 11.9998 4C10.6822 3.99999 6.99982 9 6.99982 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </MagneticEffect>
        </div>
      </div>

      <div className="absolute start-[2%] end-[2%] bottom-5 flex flex-wrap items-center gap-2 md:bottom-8">
        <button type="button" className={toolBtn} aria-pressed={!paused} onClick={() => setPaused((p) => !p)}>
          {paused ? `▶ ${t.life.play}` : `❚❚ ${t.life.pause}`}
        </button>
        <button type="button" className={toolBtn} onClick={() => life.current?.step()}>
          {t.life.step}
        </button>
        <button type="button" className={toolBtn} onClick={() => life.current?.next()}>
          {t.life.next}
        </button>
        <button
          type="button"
          className={toolBtn}
          onClick={() => {
            life.current?.clear();
            setPaused(true);
          }}
        >
          {t.life.clear}
        </button>
        <p className="text-ink-muted bg-paper/70 ms-1 rounded px-1 font-mono text-xs backdrop-blur-sm max-sm:basis-full">
          {t.life.hint}
        </p>
      </div>
    </footer>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { getLenis } from '@/lib/lenis-store';
import { useDict } from '@/lib/i18n-client';
import { lessMotion, matches } from '@/lib/media';

/** Big screens with a mouse only: phones keep the page light (and have no room in the margin). */
const QUERY = '(min-width: 64rem) and (hover: hover) and (pointer: fine)';
const SECTIONS = ['services', 'works', 'about-me-section', 'experience', 'testimonials-section', 'blog', 'contact-section'];

// A wavy line in the page margin: 24 wide, 480 tall (about the rail's real size, so the cell isn't stretched).
const PATH =
  'M12 0 C22 40 2 80 12 120 S22 200 12 240 S2 320 12 360 S22 440 12 480';

/**
 * Two small scroll scenes that ride on the same plugins (desktop only):
 * the featured project's screen settles from tilted to flat as it comes up, and the
 * experience timeline cell of the job in the middle of the screen lights up.
 */
function homeScenes(ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger) {
  const scenes: { kill: () => void }[] = [];
  if (lessMotion()) return scenes;
  const screen = document.querySelector('.works-featured-screen');
  if (screen) {
    const tween = gsap.fromTo(
      screen,
      { scale: 0.9, rotate: -2 },
      {
        scale: 1,
        rotate: 0,
        ease: 'none',
        scrollTrigger: { trigger: screen, start: 'top bottom', end: 'center 55%', scrub: 0.6 },
      },
    );
    scenes.push({ kill: () => (tween.scrollTrigger?.kill(), tween.kill()) });
  }
  document.querySelectorAll('.xp-item').forEach((item) => {
    scenes.push(ScrollTrigger.create({ trigger: item, start: 'top 60%', end: 'bottom 60%', toggleClass: 'is-current' }));
  });
  return scenes;
}

type Stop = { id: string; label: string; at: number; x: number; y: number };

/**
 * Home page scroll rail (desktop): a red cell rides a curved path in the margin as you scroll
 * (GSAP MotionPathPlugin + ScrollTrigger scrub). Each section is a waypoint on the path:
 * it fills in once you reach it, and clicking it scrolls there.
 * The plugins load only here, after the page is ready, and only on big screens with a mouse.
 */
export function ScrollRail() {
  const { ui } = useDict();
  const pathRef = useRef<SVGPathElement>(null);
  const cellRef = useRef<HTMLSpanElement>(null);
  const [stops, setStops] = useState<Stop[]>([]);
  const [active, setActive] = useState(-1);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!matches(QUERY)) return;
    let cancelled = false;
    let cleanup = () => {};

    (async () => {
      const [{ ScrollTrigger }, { MotionPathPlugin }] = await Promise.all([
        import('gsap/ScrollTrigger'),
        import('gsap/MotionPathPlugin'),
      ]);
      if (cancelled || !pathRef.current || !cellRef.current) return;
      gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
      setOn(true);

      // Lenis moves the page: tell ScrollTrigger on every Lenis frame.
      const lenis = getLenis();
      const sync = () => ScrollTrigger.update();
      lenis?.on('scroll', sync);

      const raw = MotionPathPlugin.getRawPath(pathRef.current);
      MotionPathPlugin.cacheRawPathMeasurements(raw);
      let fractions: number[] = [];
      let current = -1;

      // Where each section starts, as a share of the whole scroll (recomputed when the layout changes).
      const measure = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const found: Stop[] = [];
        for (const id of SECTIONS) {
          const el = document.getElementById(id);
          if (!el) continue;
          const top = el.getBoundingClientRect().top + window.scrollY;
          const at = Math.min(1, Math.max(0, top / max));
          const p = MotionPathPlugin.getPositionOnPath(raw, at);
          const label = (el.querySelector('h2')?.textContent ?? id).replace(/\s+/g, ' ').trim().slice(0, 40);
          found.push({ id, label, at, x: p.x, y: p.y });
        }
        fractions = found.map((s) => s.at);
        setStops(found);
      };

      const ride = gsap.to(cellRef.current, {
        ease: 'none',
        motionPath: { path: pathRef.current, align: pathRef.current, alignOrigin: [0.5, 0.5] },
        scrollTrigger: {
          trigger: document.documentElement,
          start: 0,
          end: 'max',
          scrub: lessMotion() ? true : 0.6,
          onUpdate: (self) => {
            let i = -1;
            for (let k = 0; k < fractions.length; k++) if (self.progress >= fractions[k] - 0.002) i = k;
            // Re-render only when the reached waypoint changes, not on every frame.
            if (i !== current) setActive((current = i));
          },
        },
      });

      const scenes = homeScenes(ScrollTrigger);

      ScrollTrigger.addEventListener('refresh', measure);
      measure();
      // Lazy images and fonts change the page height after load: re-measure (debounced).
      let t = 0;
      const ro = new ResizeObserver(() => {
        clearTimeout(t);
        t = window.setTimeout(() => ScrollTrigger.refresh(), 200);
      });
      ro.observe(document.body);

      cleanup = () => {
        lenis?.off('scroll', sync);
        ScrollTrigger.removeEventListener('refresh', measure);
        ro.disconnect();
        clearTimeout(t);
        scenes.forEach((st) => st.kill());
        ride.scrollTrigger?.kill();
        ride.kill();
      };
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(el, { duration: lessMotion() ? 0 : 1.2 });
    else el.scrollIntoView({ behavior: lessMotion() ? 'auto' : 'smooth' });
  };

  return (
    <nav
      aria-label={ui.nav.sections}
      className={`scroll-rail fixed top-1/2 start-1.5 z-30 hidden h-[56svh] w-6 -translate-y-1/2 transition-opacity duration-500 lg:block ${
        on ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <div className="relative size-full">
        <svg viewBox="0 0 24 480" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
          <path ref={pathRef} d={PATH} fill="none" className="stroke-line" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <ul>
          {stops.map((s, i) => (
            <li key={s.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${(s.x / 24) * 100}%`, top: `${(s.y / 480) * 100}%` }}>
              <button
                type="button"
                onClick={() => go(s.id)}
                aria-label={s.label}
                aria-current={i === active ? 'location' : undefined}
                className="group/stop relative grid size-6 cursor-pointer place-items-center"
              >
                <span
                  className={`block size-2.5 rounded-[var(--radius-cell)] border transition-colors duration-300 ${
                    i <= active ? 'bg-ink border-ink' : 'bg-paper border-ink/40'
                  }`}
                />
                <span className="bg-ink text-paper pointer-events-none absolute start-8 top-1/2 -translate-y-1/2 rounded-full px-3 py-1 font-mono text-xs whitespace-nowrap uppercase opacity-0 transition-opacity group-hover/stop:opacity-100 group-focus-visible/stop:opacity-100">
                  {s.label}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <span ref={cellRef} aria-hidden="true" className="bg-red absolute top-0 left-0 block size-3 rounded-[var(--radius-cell)]" />
      </div>
    </nav>
  );
}

'use client';

import Image from 'next/image';
import { useGSAP } from '@gsap/react';
import { animateHeroNav, hasIntroPlayed } from '@/lib/animations';
import { MyName, RHMark } from '@/components/design';
import { HandNote } from '@/components/design/HandNote';
import { Button } from '@/components/common/Button';
import { SplitText } from '@/components/SplitText';
import { useDict } from '@/lib/i18n-client';
import { LifeGrid } from '@/components/design/LifeGrid';

export function Hero() {
  const { now, site, ui, href } = useDict();
  const t = ui.hero;
  const heroIntro = t.intro;
  useGSAP(() => {
    // Coming back to "/" via client-side navigation: the loading screen won't
    // run again, so play the hero entrance here.
    if (hasIntroPlayed()) animateHeroNav();
  }, []);

  // Pinned under the next section only on tall screens: on a phone in landscape the hero
  // is taller than the screen, so it scrolls normally (otherwise its CTA would be covered).
  return (
    <section className="padding-x! tall:mb-[-100svh] py-0">
      <div
        id="hero"
        className="hero-scroll-fade tall:sticky top-0 flex min-h-svh w-full items-end pt-24 pb-[clamp(2.25rem,2.1786rem_+_0.3571vi,2.5rem)] lg:pt-28"
      >
        <div className="relative flex w-full flex-col items-center">
          <div className="w-full items-end overflow-clip">
            <div className="flex w-full items-start justify-between gap-6">
              <MyName />
              <div id="star" className="hidden! sm:block! mt-[2vw] translate-x-full">
                <RHMark blink title={`${site.name} logo`} className="size-[clamp(3.5rem,8vw,9rem)]" />
              </div>
            </div>
          </div>

          <div className="lg:column-gap! spacing-t! grid w-full grid-cols-12">
            <div className="col-span-full flex flex-col items-start gap-14 sm:col-span-4">
              <div className="overflow-hidden">
                <svg
                  id="down-arrow"
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="1.25"
                  viewBox="6 6 12 12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="hidden! sm:block! text-red m-0 size-4 -translate-x-full p-0 md:size-6"
                  height="1em"
                  width="1em"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <line x1="7" y1="7" x2="17" y2="17" />
                  <polyline points="17 7 17 17 7 17" />
                </svg>
              </div>

              <p className="sr-only">{heroIntro}</p>
              <SplitText
                id="whoAmI"
                text={heroIntro}
                ariaHidden
                className="who-am-i heading-5 w-full tracking-wide max-w-[30ch] overflow-clip leading-snug font-medium text-balance sm:max-w-[37ch] lg:text-start"
                isSpace
              />

              <div className="relative origin-left overflow-hidden sm:scale-150">
                <div id="contact-btn" className="flex -translate-y-full">
                  <Button label={t.cta} url={href('/contact')} variant="red" />
                </div>
              </div>
            </div>

            <div
              id="profile-container"
              className="relative col-span-4 mt-10 h-[20svh] max-w-lg flex-col rounded-lg select-none sm:mt-0 sm:h-full md:flex md:h-[50svh]"
            >
              <HandNote
                text={t.handNote}
                className="absolute -top-12 -start-28 z-3 hidden lg:flex"
                arrowClassName="rotate-[25deg] rtl:-scale-x-100 rtl:-rotate-[25deg]"
              />
              <div className="overlay bg-paper absolute inset-0 z-2" />
              <Image
                id="profile-img"
                src="/images/profile.webp"
                alt={t.photoAlt}
                width={800}
                height={1000}
                className="size-full scale-90 rounded-lg object-cover object-top brightness-110 grayscale"
                priority
                fetchPriority="high"
                sizes="(min-width: 640px) 33vw, 100vw"
              />
            </div>

            <div className="relative col-span-8 flex size-full flex-col items-end justify-between gap-4 overflow-clip text-end sm:col-span-4 md:h-[50svh]">
              <aside
                id="now-card"
                aria-label={t.nowAria}
                className="bg-teal relative hidden w-full max-w-sm shrink-0 translate-x-[110%] flex-col overflow-hidden rounded-[var(--radius-card)] text-start text-white shadow-[var(--shadow-card)] lg:flex"
              >
                <LifeGrid
                  theme="ink"
                  liveOpacity={0.35}
                  density={0.2}
                  fps={5}
                  className="pointer-events-none absolute inset-0 size-full opacity-60"
                />
                <div className="relative p-5">
                  <a
                    href={href('/now')}
                    className="flex items-center gap-2 font-mono text-xs tracking-wider uppercase underline-offset-4 hover:underline"
                  >
                    <span className="bg-mustard rh-cursor-blink inline-block size-2.5 rounded-[var(--radius-cell)]" />
                    {t.nowTitle} {ui.arrow}
                  </a>
                  <ul className="mt-3 space-y-2.5">
                    {now.map((item) => (
                      <li key={item.label} className="border-t border-white/25 pt-2.5">
                        <span className="block font-mono text-[0.7rem] tracking-wider text-white/70 uppercase">
                          {item.label}
                        </span>
                        {item.href ? (
                          <a href={href(item.href)} className="font-display text-base leading-snug font-semibold xl:text-lg underline-offset-4 hover:underline">
                            {item.text} {ui.arrow}
                          </a>
                        ) : (
                          <span className="font-display text-base leading-snug font-semibold xl:text-lg">{item.text}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
              <div
                id="available-for-work"
                className="mt-auto flex translate-y-full flex-col items-end"
              >
                <p className="3xl:text-base block leading-snug font-medium -tracking-tight uppercase">
                  {t.available}
                </p>
                <h3 className="heading-2 block leading-none font-bold -tracking-tight">
                  {site.availableFrom}
                </h3>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div id="hero-end" className="h-svh" />
    </section>
  );
}

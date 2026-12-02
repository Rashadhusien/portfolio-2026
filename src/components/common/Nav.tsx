'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { BurgerMenuBtn } from '@/components/BurgerMenuBtn';
import { MagneticEffect } from '@/components/MagneticEffect';
import { Button } from '@/components/common/Button';
import { Link } from '@/components/common/Link';
import { RHMark } from '@/components/design/RHMark';
import { PaletteButton } from '@/components/common/PaletteButton';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import {
  animateNavbarEnter,
  animateNavbarLeave,
  navbarScale,
} from '@/lib/animations';
import { useDict } from '@/lib/i18n-client';
import { switchLocalePath } from '@/lib/locale';
import { gotoSection } from '@/lib/functions';
import { MEDIA, matches } from '@/lib/media';
import { useSwipe } from '@/lib/swipe';
import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

type NavProps = {
  onScrollLock?: (isLocked: boolean) => void;
};

export function Nav({ onScrollLock }: NavProps) {
  'use memo'; // compiled by the React Compiler (opt-in, see next.config.ts)
  const [isNavbarOpen, setIsNavbarOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { navbarLinks, navLinks, site, socialLinks, ui, locale, href } = useDict();
  const t = ui.nav;
  const comma = locale === 'ar' ? '،' : ',';

  const toggleBtnClickAnimation = () => {
    setIsNavbarOpen((prev) => !prev);
  };

  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      onScrollLock?.(isNavbarOpen);
      return;
    }
    onScrollLock?.(isNavbarOpen);
    const x = navRef.current;
    if (!x) return;

    if (isNavbarOpen) {
      animateNavbarEnter('#navbar', '#navLinks li a', '.contact');
      x.focus();
    } else {
      animateNavbarLeave('#navbar', '#navLinks li a', '.contact');
      x.blur();
    }
  }, [isNavbarOpen, onScrollLock]);

  useGSAP(
    () => {
      // On inner pages (no hero) and on phones (no header links) the menu button is always visible.
      if (!document.querySelector('#hero') || !matches(MEDIA.desktop)) {
        gsap.set('#burger', { scale: 1 });
        return;
      }
      gsap.set('#burger', { scale: 0 });
      // Show the button once the hero is half scrolled: the hero itself is sticky, so watch
      // the spacer after it reaching the middle of the screen (or already above it).
      const end = document.getElementById('hero-end');
      if (!end) return;
      const io = new IntersectionObserver(
        ([entry]) => navbarScale('#burger', entry.isIntersecting || entry.boundingClientRect.top < 0),
        { rootMargin: '0px 0px -50% 0px' },
      );
      io.observe(end);
      return () => io.disconnect();
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  // The menu slides in from the right edge (both languages): swiping right closes it.
  useSwipe(navRef, { onRight: () => isNavbarOpen && setIsNavbarOpen(false) });

  const handleGotoSection = (url: string) => {
    toggleBtnClickAnimation();
    gotoSection(url);
  };

  return (
    <>
      <BurgerMenuBtn
        onClick={toggleBtnClickAnimation}
        isOpen={isNavbarOpen}
        className="z-9999 scale-0 drop-shadow-lg"
        id="burger"
      />

      <div
        aria-hidden="true"
        onClick={toggleBtnClickAnimation}
        className={`fixed inset-0 z-9998 size-full bg-black opacity-50 select-none ${!isNavbarOpen ? 'hidden' : ''}`}
      />

      <div
        ref={navRef}
        tabIndex={-1}
        id="navbar"
        role="dialog"
        aria-modal="true"
        aria-label={t.menu}
        inert={!isNavbarOpen}
        onKeyDown={(e) => {
          if (e.key === 'Escape') toggleBtnClickAnimation();
        }}
        className="bg-tone-950 fixed top-[1dvh] right-0 z-9998 h-[98dvh] w-[98%] translate-x-full rounded-s-lg p-5! will-change-auto select-none focus:outline-hidden sm:p-10! md:w-3/5 md:px-20! lg:w-2/5"
      >
        <RHMark
          variant="paper"
          className="pointer-events-none absolute end-8 bottom-8 size-40 opacity-10 md:size-56"
        />
        <div className="flex h-full flex-col items-center justify-between gap-6">
          {/* Scrolls on its own if a short screen can't fit every link. */}
          <div className="relative z-19 -mx-6 min-h-0 w-[calc(100%+3rem)] flex-1 overflow-y-auto overscroll-contain px-6 [scrollbar-width:none]">
            {/* Size follows the screen height so all links fit: ~4.6dvh per line, capped at heading-2. */}
            <ul
              className="text-tone-50 mt-10! text-[clamp(1.5rem,4.2dvh,3.25rem)] font-bold md:mt-16! rtl:text-[clamp(1.3rem,3.3dvh,2.75rem)]"
              id="navLinks"
            >
              {navbarLinks.map((l) => (
                <li key={l.label} id={l.label} className="overflow-y-clip">
                  <a
                    href={href(l.url)}
                    onClick={(e) => {
                      // Section links scroll; page links ("/content") navigate in-app so the transition plays.
                      e.preventDefault();
                      if (l.url.startsWith('#')) handleGotoSection(l.url);
                      else {
                        toggleBtnClickAnimation();
                        router.push(href(l.url));
                      }
                    }}
                    className="group flex h-full w-fit translate-y-full cursor-pointer items-center justify-start py-[0.06em] leading-[1.2] will-change-auto rtl:leading-[1.45]"
                  >
                    <span className="bg-tone-50 h-4 w-4 scale-0 rounded-full opacity-0 transition-all duration-300 ease-in-out group-hover:scale-100 group-hover:opacity-100" />
                    <p className="-translate-x-5 transition-all duration-300 ease-in-out group-hover:translate-x-5 rtl:translate-x-5 rtl:group-hover:-translate-x-5">
                      {l.label}
                    </p>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="w-full shrink-0">
            <div className="text-tone-50 h-full font-normal">
              <div className="text-start text-sm font-bold uppercase">{t.email}</div>
              <Link
                className="font-medium tracking-wider"
                label={site.email}
                url={`mailto:${site.email}`}
              />
              <a
                href={switchLocalePath(locale, pathname)}
                hrefLang={locale === 'ar' ? 'en' : 'ar'}
                lang={locale === 'ar' ? 'en' : 'ar'}
                className="bg-red text-on-red mt-4 inline-block rounded-full px-4 py-1.5 text-sm font-semibold"
              >
                {ui.langSwitch.label}
              </a>
              <ThemeToggle className="border-tone-600 hover:border-tone-50 ms-2 inline-grid align-middle" />
              <PaletteButton className="border-tone-600! text-tone-300! hover:text-tone-50! ms-2 inline-flex align-middle" />
              <div className="mt-4 flex flex-wrap justify-start gap-1">
                {socialLinks.map((social) => (
                  <Button
                    key={social.label}
                    className="contact border-tone-600 border opacity-0"
                    label={social.label}
                    url={social.url}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <header className="padding-x! absolute inset-0 z-20 h-fit -translate-y-full pt-[calc(1.5rem+env(safe-area-inset-top))] will-change-auto">
        <nav className="flex justify-between pe-16 lg:pe-24">
          <MagneticEffect
            divId="name-container"
            textId="name"
            magnetoStrengthVal={20}
            magnetoTextStrengthVal={10}
          >
            <NextLink
              href={href('/')}
              id="name-container"
              aria-label={t.home}
              className="group -m-10 block h-fit cursor-pointer p-10"
            >
              <span id="name" className="flex items-center">
                <RHMark className="size-9 md:size-11" />
              </span>
            </NextLink>
          </MagneticEffect>

          <div className="flex justify-start">
            {locale === 'ar' ? (
              <p className="text-tone-400 hidden self-center text-base font-bold whitespace-nowrap select-none xl:block">
                {t.tagline.join(' ')}
              </p>
            ) : (
              <p className="heading-6 text-tone-500 hidden text-3xl font-bold uppercase select-none xl:block">
                {t.tagline[0]} <br />
                {t.tagline[1]}
              </p>
            )}
          </div>
          <div className="flex">
            <ul className="hidden w-full flex-1 gap-1 overflow-y-hidden text-lg font-medium md:flex md:gap-2 md:text-xl lg:gap-4 lg:text-2xl xl:text-3xl">
              {navLinks.map((l, index) => (
                <Link
                  key={l.label}
                  tag="li"
                  label={l.label + (index !== navLinks.length - 1 ? comma : '')}
                  url={href(l.url)}
                  className={l.url === '/content' ? 'text-teal-ink' : undefined}
                />
              ))}
            </ul>
            {/* Language on top, theme + search below: stacked so the header stays as wide as before. */}
            <div className="ms-4 hidden flex-col items-center gap-1.5 self-center md:flex">
              <a
                href={switchLocalePath(locale, pathname)}
                hrefLang={locale === 'ar' ? 'en' : 'ar'}
                lang={locale === 'ar' ? 'en' : 'ar'}
                aria-label={ui.langSwitch.aria}
                className="border-ink hover:bg-ink hover:text-paper h-fit rounded-full border px-3 py-1 text-sm font-semibold transition-colors lg:text-base"
              >
                {ui.langSwitch.label}
              </a>
              <div className="flex items-center gap-1.5">
                <ThemeToggle className="border-ink/30 hover:border-ink grid size-7!" />
                <PaletteButton className="hidden size-7 justify-center px-0! py-0! 2xl:flex [&_kbd]:hidden" />
              </div>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}

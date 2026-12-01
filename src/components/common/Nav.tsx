'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { BurgerMenuBtn } from '@/components/BurgerMenuBtn';
import { MagneticEffect } from '@/components/MagneticEffect';
import { Button } from '@/components/common/Button';
import { Link } from '@/components/common/Link';
import { RHMark } from '@/components/design/RHMark';
import {
  animateNavbarEnter,
  animateNavbarLeave,
  navbarScale,
} from '@/lib/animations';
import { navbarLinks, navLinks, site, socialLinks } from '@/lib/data';
import { gotoSection } from '@/lib/functions';
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';

type NavProps = {
  onScrollLock?: (isLocked: boolean) => void;
};

export function Nav({ onScrollLock }: NavProps) {
  const [isNavbarOpen, setIsNavbarOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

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
      // On inner pages (no hero) the menu button is always visible.
      if (!document.querySelector('#hero')) {
        gsap.set('#burger', { scale: 1 });
        return;
      }
      gsap.set('#burger', { scale: 0 });
      navbarScale('#burger', '#hero');
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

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
        aria-label="Site menu"
        inert={!isNavbarOpen}
        onKeyDown={(e) => {
          if (e.key === 'Escape') toggleBtnClickAnimation();
        }}
        className="bg-tone-950 fixed top-[1dvh] right-0 z-9998 h-[98dvh] w-full translate-x-full rounded-s-lg p-5! will-change-auto select-none focus:outline-hidden max-md:w-[98%] sm:p-10! md:w-3/5 md:px-20! lg:w-2/5"
      >
        <RHMark
          variant="paper"
          className="pointer-events-none absolute right-8 bottom-8 size-40 opacity-10 md:size-56"
        />
        <div className="flex h-full flex-col items-center justify-between">
          <div className="relative z-19 w-full">
            <ul className="heading-2 text-tone-50 mt-12! font-bold md:mt-24!" id="navLinks">
              {navbarLinks.map((l) => (
                <li key={l.label} id={l.label} className="overflow-y-clip">
                  <a
                    href={l.url}
                    onClick={(e) => {
                      // Page links ("/content") navigate normally; section links scroll.
                      if (!l.url.startsWith('#')) return;
                      e.preventDefault();
                      handleGotoSection(l.url);
                    }}
                    className="group my-2 flex h-full w-fit translate-y-full cursor-pointer items-center justify-start leading-none will-change-auto"
                  >
                    <span className="bg-tone-50 h-4 w-4 scale-0 rounded-full opacity-0 transition-all duration-300 ease-in-out group-hover:scale-100 group-hover:opacity-100" />
                    <p className=" -translate-x-5 transition-all duration-300 ease-in-out group-hover:translate-x-5">
                      {l.label}
                    </p>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="w-full">
            <div className="text-tone-50 mt-2 h-full font-normal">
              <div className="text-left text-sm font-bold uppercase">Email address</div>
              <Link
                className="font-medium tracking-wider"
                label={site.email}
                url={`mailto:${site.email}`}
              />
              <div className="mt-6 flex flex-wrap justify-start gap-1">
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

      <header className="padding-x! absolute inset-0 z-20 h-fit -translate-y-full pt-6 will-change-auto">
        <nav className="flex justify-between pr-16 lg:pr-24">
          <MagneticEffect
            divId="name-container"
            textId="name"
            magnetoStrengthVal={20}
            magnetoTextStrengthVal={10}
          >
            <NextLink
              href="/"
              id="name-container"
              aria-label={`${site.name} — home`}
              className="group -m-10 block h-fit cursor-pointer p-10"
            >
              <span id="name" className="flex items-center gap-3">
                <RHMark className="size-8 md:size-10" />
                <span className="font-display text-xl leading-none font-semibold tracking-tight md:text-2xl">
                  {site.name}
                </span>
              </span>
            </NextLink>
          </MagneticEffect>

          <div className="flex justify-start">
            <p className="heading-6 text-3xl text-tone-400 hidden font-bold uppercase select-none xl:block">
              available for freelance <br />
              work and collaboration
            </p>
          </div>
          <div className="flex">
            <ul className="w-full flex-1 gap-1 overflow-y-hidden text-lg font-medium md:flex md:gap-2 md:text-xl lg:gap-4 lg:text-2xl xl:text-3xl">
              {navLinks.map((l, index) => (
                <Link
                  key={l.label}
                  tag="li"
                  label={l.label + (index !== navLinks.length - 1 ? ',' : '')}
                  url={l.url}
                  className={l.url === '/content' ? 'text-teal-ink' : undefined}
                />
              ))}
            </ul>
          </div>
        </nav>
      </header>
    </>
  );
}

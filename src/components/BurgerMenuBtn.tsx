'use client';

import { MagneticEffect } from '@/components/MagneticEffect';
import { useDict } from '@/lib/i18n-client';

type BurgerMenuBtnProps = {
  onClick: () => void;
  isOpen: boolean;
  className?: string;
  id?: string;
};

export function BurgerMenuBtn({ onClick, isOpen, className, id }: BurgerMenuBtnProps) {
  const { ui } = useDict();
  return (
    <MagneticEffect divId="magneto" textId="magnetoText">
      <div id={id} className={`fixed top-[calc(1.75rem+env(safe-area-inset-top))] end-[calc(1.75rem+max(env(safe-area-inset-left),env(safe-area-inset-right)))] z-20 ${className ?? ''}`}>
        {/* Slides away while scrolling down (common/ScrollHeader). Its own wrapper: GSAP owns the transforms of #burger and #magneto. */}
        <div className="scroll-hide">
          <button
            type="button"
            id="magneto"
            onClick={onClick}
            aria-label={isOpen ? ui.nav.closeMenu : ui.nav.openMenu}
            aria-expanded={isOpen}
            aria-controls="navbar"
            className={`flex-center bg-red size-14 cursor-pointer rounded-full shadow-[var(--shadow-card)] ease-in-out lg:size-[4.5rem] ${isOpen ? 'active' : ''}`}
          >
            <span
              aria-hidden="true"
              className="before:bg-on-red after:bg-on-red w-[100%] text-center"
              id="magnetoText"
            />
          </button>
        </div>
      </div>
    </MagneticEffect>
  );
}

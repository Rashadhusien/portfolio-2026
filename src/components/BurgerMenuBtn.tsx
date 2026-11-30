'use client';

import { MagneticEffect } from '@/components/MagneticEffect';

type BurgerMenuBtnProps = {
  onClick: () => void;
  isOpen: boolean;
  className?: string;
  id?: string;
};

export function BurgerMenuBtn({ onClick, isOpen, className, id }: BurgerMenuBtnProps) {
  return (
    <MagneticEffect divId="magneto" textId="magnetoText">
      <div id={id} className={`fixed top-7 right-7 z-20 ${className ?? ''}`}>
        <button
          type="button"
          id="magneto"
          onClick={onClick}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
          aria-controls="navbar"
          className={`flex-center bg-flax-smoke-300 size-14 cursor-pointer rounded-full brightness-90 ease-in-out lg:size-[4.5rem] ${isOpen ? 'active' : ''}`}
        >
          <span
            aria-hidden="true"
            className="before:bg-flax-smoke-700 after:bg-flax-smoke-700 w-[100%] text-center"
            id="magnetoText"
          />
        </button>
      </div>
    </MagneticEffect>
  );
}

'use client';

import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Cursor } from '@/components/design/Cursor';
import { LoadingScreen } from '@/components/design/LoadingScreen';
import { Nav } from '@/components/common/Nav';
import { CommandPalette } from '@/components/common/CommandPalette';
import { ChatButton } from '@/components/common/ChatButton';
import { ScrollHeader } from '@/components/common/ScrollHeader';
import { EasterEgg } from '@/components/design/EasterEgg';
import { MotionCommand, ThemeCommand } from '@/components/common/ThemeToggle';
import { RevealObserver } from '@/components/RevealObserver';
import { getLenis } from '@/lib/lenis-store';

gsap.registerPlugin(useGSAP);

// Dev-only handle for debugging animations from the browser console.
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
  (window as unknown as { gsap: typeof gsap }).gsap = gsap;
}

function handleScrollLock(isLocked: boolean) {
  const lenis = getLenis();
  if (!lenis) return;
  if (isLocked) lenis.stop();
  else lenis.start();
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <LoadingScreen />

      {/* Film-grain overlay: a tiny tiled WebP (an SVG turbulence filter was too costly on mobile) */}
      <div
        aria-hidden="true"
        className="grain pointer-events-none fixed inset-0 z-50 opacity-60"
        style={{ backgroundImage: 'url(/images/grain.webp)', backgroundSize: '96px 96px' }}
      />

      <Cursor />
      <ScrollHeader />
      <Nav onScrollLock={handleScrollLock} />
      <CommandPalette />
      <EasterEgg />
      <ThemeCommand />
      <MotionCommand />
      <RevealObserver />
      <ChatButton />
      {children}
    </>
  );
}

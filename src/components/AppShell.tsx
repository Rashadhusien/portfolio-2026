'use client';

import { useCallback } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Cursor } from '@/components/design/Cursor';
import { LoadingScreen } from '@/components/design/LoadingScreen';
import { Nav } from '@/components/common/Nav';
import { getLenis } from '@/lib/lenis-store';

gsap.registerPlugin(useGSAP);

// Dev-only handle for debugging animations from the browser console.
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
  (window as unknown as { gsap: typeof gsap }).gsap = gsap;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const handleScrollLock = useCallback((isLocked: boolean) => {
    const lenis = getLenis();
    if (!lenis) return;
    if (isLocked) lenis.stop();
    else lenis.start();
  }, []);

  return (
    <>
      <LoadingScreen />

      {/* Film-grain overlay */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50">
        <svg className="size-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noise">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="1" stitchTiles="stitch" />
            <feBlend mode="screen" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noise)" opacity="0.08" />
        </svg>
      </div>

      <Cursor />
      <Nav onScrollLock={handleScrollLock} />
      {children}
    </>
  );
}

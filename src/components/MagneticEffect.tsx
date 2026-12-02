'use client';

import { useEffect, type ReactNode } from 'react';
import { activateMagneto, resetMagneto } from '@/lib/animations';
import { MEDIA, useMedia } from '@/lib/media';

type MagneticEffectProps = {
  divId: string;
  textId: string;
  magnetoStrengthVal?: number;
  magnetoTextStrengthVal?: number;
  children: ReactNode;
};

export function MagneticEffect({
  divId,
  textId,
  magnetoStrengthVal = 70,
  magnetoTextStrengthVal = 50,
  children,
}: MagneticEffectProps) {
  // Only with a real mouse: on touch screens the button stays still.
  const hoverable = useMedia(MEDIA.hover);

  useEffect(() => {
    if (!hoverable) return;

    const magneto = document.getElementById(divId) as HTMLElement | null;
    const magnetoText = document.getElementById(textId) as HTMLElement | null;
    if (!magneto || !magnetoText) return;

    const handleMouseMove = (e: MouseEvent) => {
      activateMagneto(
        e,
        magneto,
        magnetoText,
        magnetoStrengthVal,
        magnetoTextStrengthVal,
      );
    };

    const handleMouseLeave = () => {
      resetMagneto(magneto, magnetoText);
    };

    magneto.addEventListener('mousemove', handleMouseMove);
    magneto.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      magneto.removeEventListener('mousemove', handleMouseMove);
      magneto.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [divId, textId, magnetoStrengthVal, magnetoTextStrengthVal, hoverable]);

  return <>{children}</>;
}

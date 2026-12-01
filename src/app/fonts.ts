import { Aref_Ruqaa, Caveat, Fraunces, IBM_Plex_Sans_Arabic, JetBrains_Mono, Reem_Kufi } from 'next/font/google';

// Brand type system (see D:\cody\rashad-brand-system\README.md §3)
export const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  axes: ['opsz'],
  display: 'swap',
});

// Arabic display face: geometric Kufi, echoes the Life-grid / pixel-R logo.
export const reemKufi = Reem_Kufi({
  subsets: ['arabic', 'latin'],
  variable: '--font-reem',
  display: 'swap',
});

export const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex',
  display: 'swap',
});

export const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const caveat = Caveat({
  subsets: ['latin'],
  variable: '--font-caveat',
  display: 'swap',
});

// Arabic hand-written notes (brand "hand" style for Arabic)
export const arefRuqaa = Aref_Ruqaa({
  subsets: ['arabic'],
  weight: ['700'],
  variable: '--font-ruqaa',
  display: 'swap',
});

export const fontVariables = [fraunces, reemKufi, plexArabic, jetbrains, caveat, arefRuqaa]
  .map((f) => f.variable)
  .join(' ');

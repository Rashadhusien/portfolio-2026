import { Amiri, Caveat, Fraunces, IBM_Plex_Sans_Arabic, JetBrains_Mono } from 'next/font/google';

// Brand type system (see D:\cody\rashad-brand-system\README.md §3)
export const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  axes: ['opsz'],
  display: 'swap',
});

export const amiri = Amiri({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-amiri',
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

export const fontVariables = [fraunces, amiri, plexArabic, jetbrains, caveat]
  .map((f) => f.variable)
  .join(' ');

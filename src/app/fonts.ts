import localFont from 'next/font/local';
import { Bricolage_Grotesque } from 'next/font/google';

export const cabinet = localFont({
  src: './fonts/CabinetGrotesk-Variable.woff2',
  variable: '--font-cabinet',
  weight: '100 900',
  display: 'swap',
});

export const switzer = localFont({
  src: './fonts/Switzer-Variable.woff2',
  variable: '--font-switzer',
  weight: '100 900',
  display: 'swap',
});

export const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-bricolage',
  display: 'swap',
});

export const fontVariables = `${cabinet.variable} ${switzer.variable} ${bricolage.variable}`;

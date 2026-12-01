import { Caveat, Fraunces, IBM_Plex_Sans_Arabic, JetBrains_Mono, Reem_Kufi } from 'next/font/google';

// English pages: preload only what the first screen needs (Latin Fraunces + Plex).
// Everything else still loads on demand, without competing with the first render.
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', axes: ['opsz'], display: 'swap' });
const plex = IBM_Plex_Sans_Arabic({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-plex',
  display: 'swap',
});
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap', preload: false });
const caveat = Caveat({ subsets: ['latin'], variable: '--font-caveat', display: 'swap', preload: false });
// Arabic snippets on English pages (course names) use Reem Kufi, loaded only when they appear.
const reem = Reem_Kufi({ subsets: ['arabic'], variable: '--font-reem', display: 'swap', preload: false });

export const fontsEn = [fraunces, plex, jetbrains, caveat, reem].map((f) => f.variable).join(' ');

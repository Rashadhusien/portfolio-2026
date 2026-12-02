import { Fraunces, IBM_Plex_Sans_Arabic, JetBrains_Mono, Reem_Kufi } from 'next/font/google';

// The global 404 ships with every route, so its fonts must not be preloaded:
// otherwise every page (Arabic included) would download the English fonts up front.
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', axes: ['opsz'], display: 'swap', preload: false });
const plex = IBM_Plex_Sans_Arabic({
  subsets: ['latin', 'arabic'],
  weight: ['400', '600', '700'],
  variable: '--font-plex',
  display: 'swap',
  preload: false,
});
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap', preload: false });
const reem = Reem_Kufi({ subsets: ['arabic'], variable: '--font-reem', display: 'swap', preload: false });

export const fontsNotFound = [fraunces, plex, jetbrains, reem].map((f) => f.variable).join(' ');

import { Aref_Ruqaa, Fraunces, IBM_Plex_Sans_Arabic, JetBrains_Mono, Reem_Kufi } from 'next/font/google';

// Arabic pages: preload Arabic Reem Kufi + Plex only.
const reem = Reem_Kufi({ subsets: ['arabic'], variable: '--font-reem', display: 'swap' });
const plex = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '600', '700'],
  variable: '--font-plex',
  display: 'swap',
});
// Latin words inside Arabic headings (TEDx, Front-End…) and decorative faces: on demand.
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', axes: ['opsz'], display: 'swap', preload: false });
const ruqaa = Aref_Ruqaa({ subsets: ['arabic'], weight: ['700'], variable: '--font-ruqaa', display: 'swap', preload: false });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap', preload: false });

export const fontsAr = [reem, plex, fraunces, ruqaa, jetbrains].map((f) => f.variable).join(' ');

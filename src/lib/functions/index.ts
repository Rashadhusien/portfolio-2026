import { getLenis } from '@/lib/lenis-store';

const ARABIC = /[؀-ۿ]/;

export function splitTextIntoChars(text: string): string[][] {
  // Arabic letters connect to each other, so Arabic words stay whole (animated per word).
  // Keep a trailing " /" glued to the last word so the slash never wraps alone.
  const glued = text.replace(/ \/\s*$/, ' /');
  return glued.split(' ').map((word) => (ARABIC.test(word) ? [word] : word.split('')));
}

/** `reveal`: CSS scroll reveal hides the letters itself (globals.css), so they render in place. */
export function getCharClassName(isFancyFont: boolean, reveal = false): string {
  let classes = reveal ? 'letters inline-block ' : 'letters translate-y-[120%] inline-block ';
  if (isFancyFont) {
    classes += ' font-display ';
  }
  return classes;
}

export function getWordWrapperClassName(isNewLine: boolean, isSpace?: boolean): string {
  let result = 'overflow-clip ';
  if (isSpace) result += 'mr-[0.25em] ';
  result += isNewLine ? 'leading-base! block ' : 'inline-block ';
  return result;
}

export const gotoSection = (url: string) => {
  // On pages other than the home page the section doesn't exist: go home first
  // (a full load so the home intro and scroll animations initialise cleanly).
  /* eslint-disable @next/next/no-location-assign-relative-destination */
  const home = window.location.pathname.startsWith('/ar') ? '/ar' : '/';
  if (url.startsWith('#') && url !== '#app' && !document.querySelector(url)) {
    window.location.href = `${home === '/' ? '' : home}/${url}`;
    return;
  }
  if (url === '#app' && !document.querySelector('#hero')) {
    window.location.href = home;
    return;
  }
  /* eslint-enable @next/next/no-location-assign-relative-destination */
  const lenis = getLenis();
  if (!lenis) {
    document.querySelector(url)?.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  lenis.start();
  lenis.scrollTo(url, { duration: 3 });
};

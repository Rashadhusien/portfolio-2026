import { getLenis } from '@/lib/lenis-store';

export function splitTextIntoChars(text: string): string[][] {
  return text.split(' ').map((word) => word.split(''));
}

export function getCharClassName(isFancyFont: boolean): string {
  let classes = 'letters translate-y-[120%] inline-block will-change-transform ';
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
  if (url.startsWith('#') && url !== '#app' && !document.querySelector(url)) {
    window.location.href = `/${url}`;
    return;
  }
  if (url === '#app' && window.location.pathname !== '/' && !document.querySelector('#hero')) {
    window.location.href = '/';
    return;
  }
  /* eslint-enable @next/next/no-location-assign-relative-destination */
  const lenis = getLenis();
  if (!lenis) {
    document.querySelector(url)?.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  lenis.start();
  if (url === '#testimonials-section') {
    lenis.scrollTo('#slider', { duration: 3 });
    return;
  }
  lenis.scrollTo(url, { duration: 3 });
};

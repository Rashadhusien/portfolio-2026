/**
 * Mobile-first audit: opens every page at phone widths (EN + AR) and reports
 *  - horizontal overflow (the page scrolls sideways),
 *  - tap targets smaller than 44×44px,
 *  - form fields under 16px (iPhone zooms in on focus).
 * Usage: npm run audit:mobile [-- http://localhost:3000]   (needs a running server)
 * Screenshots go to .mobile-audit/ (ignored by git).
 */
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const BASE = process.argv[2] ?? 'http://localhost:3000';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe';
const WIDTHS = [360, 390, 412];
const PAGES = ['/', '/work', '/contact', '/content', '/now', '/uses', '/cv', '/guestbook', '/blog', '/blog/building-tedx-ticketing', '/work/tedx-event-management'];
const OUT = '.mobile-audit';
mkdirSync(OUT, { recursive: true });

type Finding = { overflow: number; offenders: string[]; small: string[]; inputs: string[] };

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
let problems = 0;

for (const locale of ['', '/ar']) {
  for (const path of PAGES) {
    const url = `${BASE}${locale}${path === '/' && locale ? '' : path}`;
    for (const width of WIDTHS) {
      const page = await browser.newPage();
      await page.emulate({
        viewport: { width, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
        userAgent: 'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36',
      });
      // tsx keeps function names with a __name() helper that doesn't exist in the page.
      await page.evaluateOnNewDocument('self.__name = (f) => f');
      await page.goto(url, { waitUntil: 'networkidle2' });
      await new Promise((r) => setTimeout(r, 3500)); // let the intro finish

      const f: Finding = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const label = (el: Element) => {
          const t = (el.getAttribute('aria-label') || (el as HTMLElement).innerText || el.getAttribute('href') || '')
            .trim()
            .replace(/\s+/g, ' ')
            .slice(0, 40);
          const id = el.id ? `#${el.id}` : '';
          return `${el.tagName.toLowerCase()}${id} "${t}"`;
        };
        const visible = (el: Element) => {
          const s = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return s.visibility !== 'hidden' && s.display !== 'none' && r.width > 0 && r.height > 0 && !el.closest('[inert],[aria-hidden="true"],dialog:not([open])');
        };

        // Sideways scrolling, and the elements that stick out (not clipped by an ancestor).
        const overflow = document.documentElement.scrollWidth - vw;
        const offenders: string[] = [];
        if (overflow > 0) {
          for (const el of document.body.querySelectorAll('*')) {
            const r = el.getBoundingClientRect();
            if ((r.right > vw + 1 || r.left < -1) && visible(el) && !el.parentElement?.closest('*')?.matches('[class*="overflow"]')) {
              offenders.push(`${label(el)} [${Math.round(r.left)}→${Math.round(r.right)}]`);
              if (offenders.length > 6) break;
            }
          }
        }

        // Tap targets: links inside running text are exempt (WCAG 2.5.8 "inline" exception).
        const small: string[] = [];
        for (const el of document.querySelectorAll('a[href], button, [role="button"], input, select, textarea, summary')) {
          if (!visible(el) || (el as HTMLElement).tabIndex < 0) continue; // honeypots, skipped controls
          if (el.tagName === 'A' && el.closest('p, li > p, article .prose, .prose') && getComputedStyle(el).display === 'inline') continue;
          // Visually hidden radios/checkboxes: the label (around it, or pointing at it) is what gets tapped.
          const box = el.matches('input[type="radio"], input[type="checkbox"]')
            ? (el.closest('label') ?? (el.id ? document.querySelector(`label[for="${el.id}"]`) : null) ?? el)
            : el;
          const r = box.getBoundingClientRect();
          if (Math.round(r.width) < 44 || Math.round(r.height) < 44) small.push(`${label(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
        }

        const inputs: string[] = [];
        for (const el of document.querySelectorAll('input, select, textarea')) {
          const size = parseFloat(getComputedStyle(el).fontSize);
          if (visible(el) && size < 16) inputs.push(`${label(el)} ${size}px`);
        }
        return { overflow, offenders, small, inputs };
      });

      const name = `${(locale || '/en').slice(1)}${path.replace(/\//g, '_') || '_home'}-${width}`;
      await page.screenshot({ path: `${OUT}/${name}.png` });
      const bad = f.overflow > 0 || f.small.length || f.inputs.length;
      if (bad) problems++;
      console.log(`${bad ? '✗' : '✓'} ${url} @${width}  overflow:${f.overflow}px  small:${f.small.length}  inputs<16:${f.inputs.length}`);
      if (width === WIDTHS[0]) {
        for (const o of f.offenders) console.log('    ↔', o);
        for (const s of [...new Set(f.small)].slice(0, 30)) console.log('    ·', s);
        for (const s of f.inputs) console.log('    ⌨', s);
      }
      await page.close();
    }
  }
}
await browser.close();
console.log(problems ? `\n${problems} page/width combinations need work.` : '\nAll pages pass.');

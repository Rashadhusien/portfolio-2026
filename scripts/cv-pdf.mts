/**
 * Saves the /cv page as A4 PDFs in both languages: public/cv-en.pdf and public/cv-ar.pdf.
 * The CV is built from src/lib/data.ts and data.ar.ts, so edit those, then run this again.
 * Usage: npm run cv [-- http://localhost:3000]   (needs a running server, a production build is best)
 */
import puppeteer from 'puppeteer-core';

const BASE = process.argv[2] ?? 'http://localhost:3000';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe';

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
for (const [path, file] of [
  ['/cv', 'public/cv-en.pdf'],
  ['/ar/cv', 'public/cv-ar.pdf'],
] as const) {
  const page = await browser.newPage();
  // Light theme and no intro animation, whatever the machine prefers.
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem('theme', 'light');
    localStorage.setItem('motion', 'less');
  });
  await page.goto(`${BASE}${path}`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: file, format: 'A4', printBackground: true, scale: 0.86, margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' } });
  console.log(`✓ ${file}`);
}
await browser.close();

/**
 * Arabic Open Graph images.
 *
 * next/og (Satori) can't join Arabic letters, so the Arabic share images are rendered
 * by headless Chrome from a small HTML template and saved as static PNGs:
 *   public/og/ar/site.png               — every Arabic page
 *   public/og/ar/blog/<slug>.png        — each published Arabic post
 *
 * Run after adding or renaming a post:  npm run og:ar
 * Uses the local Chrome (override with CHROME_PATH).
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';

process.env.NEXT_PUBLIC_VERCEL_ENV = 'production'; // only published posts

const { visiblePosts } = await import('../src/content/blog/posts');
const { getDict } = await import('../src/lib/dict');
const { RH_CELLS, RH_CURSOR } = await import('../src/components/design/RHMark');

const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe';
const root = process.cwd();
const outDir = join(root, 'public/og/ar');
mkdirSync(join(outDir, 'blog'), { recursive: true });

const { site } = getDict('ar');
const photo = `data:image/jpeg;base64,${readFileSync(join(root, 'public/images/profile-og.jpg')).toString('base64')}`;

const mark = (cell: string, cursor: string, unit = 1) =>
  `<div style="position:relative;width:${82 * unit}px;height:${82 * unit}px">${[...RH_CELLS, RH_CURSOR]
    .map(
      ([c, r], i) =>
        `<div style="position:absolute;left:${c * 12 * unit}px;top:${r * 12 * unit}px;width:${10 * unit}px;height:${10 * unit}px;border-radius:${unit}px;background:${i === RH_CELLS.length ? cursor : cell}"></div>`,
    )
    .join('')}</div>`;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const page = (body: string) => `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Reem+Kufi:wght@600;700&family=IBM+Plex+Sans+Arabic:wght@400;600&display=block" rel="stylesheet">
<style>
  *{margin:0;box-sizing:border-box}
  html,body{width:1200px;height:630px}
  body{font-family:'IBM Plex Sans Arabic',sans-serif;-webkit-font-smoothing:antialiased}
  .display{font-family:'Reem Kufi',sans-serif;font-weight:700;line-height:1.15}
</style></head><body>${body}</body></html>`;

const siteHtml = page(`
<div style="display:flex;width:100%;height:100%;background:#F3EEE4;color:#1B1A18;padding:64px;gap:56px">
  <div style="display:flex;flex-direction:column;justify-content:space-between;flex:1">
    <div style="display:flex;align-items:center;gap:20px">
      ${mark('#1B1A18', '#DB3A2B')}
      <div dir="ltr" style="font-size:26px;color:#5C564D;letter-spacing:3px">${site.url.replace('https://', '').toUpperCase()}</div>
    </div>
    <div>
      <div class="display" style="font-size:112px">${esc(site.name)}</div>
      <div style="font-size:40px;margin-top:20px;color:#5C564D"><bdi>${esc(site.role)}</bdi></div>
      <div dir="ltr" style="font-size:30px;margin-top:8px;color:#5C564D;text-align:right">Next.js · React · TypeScript</div>
    </div>
    <div><span style="display:inline-block;background:#DB3A2B;color:#fff;font-size:28px;font-weight:600;padding:14px 28px;border-radius:999px">متاح لشغل فريلانس · ${esc(site.country)}</span></div>
  </div>
  <img src="${photo}" width="360" height="502" style="border-radius:24px;object-fit:cover">
</div>`);

const postHtml = (title: string, tags: string[]) =>
  page(`
<div style="display:flex;flex-direction:column;justify-content:space-between;width:100%;height:100%;background:#1B1A18;color:#F3EEE4;padding:72px">
  <div style="display:flex;align-items:center;gap:20px">
    ${mark('#F3EEE4', '#DB3A2B')}
    <div style="font-size:28px;color:#A8A196">ببني قدامكم · ${esc(site.name)}</div>
  </div>
  <div class="display" style="font-size:${title.length > 40 ? 68 : 84}px">${esc(title)}</div>
  <div style="display:flex;gap:12px">${tags
    .slice(0, 4)
    .map((t) => `<span dir="ltr" style="border:2px solid #5C564D;border-radius:999px;padding:8px 20px;font-size:24px;color:#D8D1C4">${esc(t)}</span>`)
    .join('')}</div>
</div>`);

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const shoot = async (html: string, file: string) => {
  const tab = await browser.newPage();
  await tab.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await tab.setContent(html, { waitUntil: 'load' });
  await tab.evaluate(() => document.fonts.ready);
  await tab.screenshot({ path: file as `${string}.png` });
  await tab.close();
  console.log('✓', file.replace(root, '').replace(/\\/g, '/'));
};

await shoot(siteHtml, join(outDir, 'site.png'));
for (const p of visiblePosts()) await shoot(postHtml(p.title.ar, p.tags), join(outDir, 'blog', `${p.slug}.png`));
await browser.close();

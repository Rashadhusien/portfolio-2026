/**
 * Draws a 1200×627 quote card (LinkedIn's image size) for a blog post, in the page's own fonts.
 * The browser shapes the text, so Arabic joins correctly (next/og can't do that).
 * Loaded only when someone presses "Quote card".
 */
export type CardInput = { quote: string; title: string; site: string; rtl: boolean };

const W = 1200;
const H = 627;
const PAD = 84;
const C = { paper: '#F3EEE4', ink: '#1B1A18', muted: '#5C564D', red: '#D93A2B', teal: '#2A8577', mustard: '#E8B23A' };

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export async function drawCard({ quote, title, site, rtl }: CardInput): Promise<Blob> {
  await document.fonts.ready;
  const h1 = document.querySelector('h1');
  const display = h1 ? getComputedStyle(h1).fontFamily : 'serif';
  const body = getComputedStyle(document.body).fontFamily;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.textAlign = 'start';
  const x = rtl ? W - PAD : PAD;

  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  // Brand band on the reading-start side, and a glider in the far corner (code × biology).
  ctx.fillStyle = C.red;
  ctx.fillRect(rtl ? W - 18 : 0, 0, 18, H);
  const cell = 22;
  const gx = rtl ? PAD : W - PAD - cell * 3 - 8;
  [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]].forEach(([cx, cy], i) => {
    ctx.fillStyle = [C.teal, C.mustard, C.red][i % 3];
    ctx.fillRect(gx + cx * (cell + 4), PAD - 10 + cy * (cell + 4), cell, cell);
  });

  // Opening quote mark
  ctx.fillStyle = C.red;
  ctx.font = `700 120px ${display}`;
  ctx.textBaseline = 'top';
  ctx.fillText('“', x, PAD - 30);

  // The quote: as big as fits in five lines
  const maxW = W - PAD * 2 - (rtl ? 0 : 40);
  let size = 60;
  let lines: string[] = [];
  for (; size >= 30; size -= 4) {
    ctx.font = `600 ${size}px ${display}`;
    lines = wrap(ctx, quote, maxW);
    if (lines.length <= 5) break;
  }
  if (lines.length > 5) lines = [...lines.slice(0, 4), `${lines[4]}…`];
  const lineH = size * 1.25;
  let y = PAD + 80;
  ctx.fillStyle = C.ink;
  for (const l of lines) {
    ctx.fillText(l, x, y);
    y += lineH;
  }

  // Footer: post title and the site
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.muted;
  ctx.font = `500 26px ${body}`;
  const [titleLine] = wrap(ctx, title, W - PAD * 2);
  ctx.fillText(titleLine === title ? title : `${titleLine}…`, x, H - PAD - 40);
  ctx.fillStyle = C.red;
  ctx.font = `600 24px ${body}`;
  ctx.fillText(site, x, H - PAD + 4);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('no image'))), 'image/png'));
}

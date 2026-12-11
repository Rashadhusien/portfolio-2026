import type gsapType from 'gsap';

/*
 * The About photo turning into Life-grid cells as it scrolls away (Phase 38). Loaded only when
 * About comes near (see PhotoCells). The real <img> stays underneath: before the effect starts the
 * canvas is empty, so the page looks exactly as without it.
 *
 * Each cell of the grid takes the photo's tone at that place. As you scroll, cells go one by one
 * (a sweep from the top, mixed with chance): the photo there turns into a flat cell, which then
 * shrinks and fades. The red cursor cell, as in the RH mark, stays till the end. Scrolling back
 * puts the photo together again.
 */

type Options = {
  canvas: HTMLCanvasElement;
  img: HTMLImageElement;
  /** gsap with ScrollTrigger registered. */
  gsap: typeof gsapType;
  /** Phones: bigger cells, a shorter run, no mouse. */
  desktop: boolean;
  /** A real mouse: cells near it lean away a little. */
  mouse: boolean;
};

const RED = '#db3a2b';
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** A steady random number per cell (same every time, so scrolling back and forth matches). */
const hash = (i: number) => {
  let x = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
};

export function startPhotoCells({ canvas, img, gsap, desktop, mouse }: Options): () => void {
  const ctx = canvas.getContext('2d');
  const frame = canvas.parentElement;
  if (!ctx || !frame) return () => {};

  const pitch = desktop ? 12 : 16;
  const cell = desktop ? 10 : 13;
  const state = { p: 0 };
  let w = 0;
  let h = 0;
  let cols = 0;
  let rows = 0;
  let tone: Uint8Array = new Uint8Array(0);
  let at: Float32Array = new Float32Array(0);
  let cursor = 0;
  let bg = '#151412';
  let pointer: { x: number; y: number } | null = null;
  let visible = true;
  let queued = 0;

  /** The tone of each cell: the photo, cropped like `object-cover object-top`, shrunk to one pixel per cell. */
  const measure = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = frame.clientWidth;
    h = frame.clientHeight;
    if (!w || !h || !img.naturalWidth) return;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / pitch);
    rows = Math.ceil(h / pitch);

    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const sw = w / scale;
    const sh = h / scale;
    const sx = (img.naturalWidth - sw) / 2;
    const small = document.createElement('canvas');
    small.width = cols;
    small.height = rows;
    const sctx = small.getContext('2d', { willReadFrequently: true });
    if (!sctx) return;
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(img, sx, 0, sw, sh, 0, 0, cols, rows);
    const data = sctx.getImageData(0, 0, cols, rows).data;
    tone = new Uint8Array(cols * rows);
    at = new Float32Array(cols * rows);
    for (let i = 0; i < cols * rows; i++) {
      // Grey, like the photo on the page.
      tone[i] = Math.round(0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]);
      const row = Math.floor(i / cols);
      // When this cell starts going: the sweep from the top, mixed with chance.
      at[i] = 0.75 * (0.55 * (row / rows) + 0.45 * hash(i));
    }
    cursor = Math.min(cols * rows - 1, Math.floor(rows * 0.8) * cols + Math.floor(cols * 0.62));
    at[cursor] = 2; // never goes the normal way
    bg = getComputedStyle(frame.closest('section') ?? document.body).backgroundColor || bg;
    draw();
  };

  const draw = () => {
    queued = 0;
    const p = state.p;
    ctx.clearRect(0, 0, w, h);
    if (p <= 0.001 || !cols) return;
    for (let i = 0; i < cols * rows; i++) {
      const q = clamp((p - at[i]) / 0.22);
      const isCursor = i === cursor;
      if (!isCursor && q <= 0) continue;
      const x = (i % cols) * pitch;
      const y = Math.floor(i / cols) * pitch;
      // Hide the photo under this cell.
      ctx.fillStyle = bg;
      ctx.fillRect(x, y, pitch, pitch);

      let size: number;
      let alpha = 1;
      if (isCursor) {
        if (p < 0.3) {
          size = pitch;
        } else {
          size = cell;
          alpha = 1 - clamp((p - 0.9) / 0.1);
        }
      } else if (q < 0.35) {
        size = pitch - (pitch - cell) * (q / 0.35); // the photo turns into a cell
      } else {
        const k = (q - 0.35) / 0.65;
        size = cell * (1 - k * k); // then it shrinks
        alpha = 1 - k * 0.6;
      }
      if (size <= 0.2 || alpha <= 0) continue;

      let ox = 0;
      let oy = 0;
      if (pointer) {
        const dx = x + pitch / 2 - pointer.x;
        const dy = y + pitch / 2 - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < 90 && d > 0) {
          const push = (1 - d / 90) * 5;
          ox = (dx / d) * push;
          oy = (dy / d) * push;
        }
      }
      const off = (pitch - size) / 2;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = isCursor && p >= 0.3 ? RED : `rgb(${tone[i]},${tone[i]},${tone[i]})`;
      ctx.fillRect(x + off + ox, y + off + oy, size, size);
      ctx.globalAlpha = 1;
    }
  };

  const request = () => {
    if (!visible || queued) return;
    queued = requestAnimationFrame(draw);
  };

  // Phones: a shorter run that ends while the photo is still partly on screen.
  const tween = gsap.to(state, {
    p: 1,
    ease: 'none',
    onUpdate: request,
    scrollTrigger: desktop
      ? { trigger: frame, start: 'center center', end: 'bottom top', scrub: 0.5, invalidateOnRefresh: true }
      : { trigger: frame, start: 'center 55%', end: 'bottom 10%', scrub: 0.3, invalidateOnRefresh: true },
  });

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) request();
  });
  io.observe(frame);
  const ro = new ResizeObserver(() => measure());
  ro.observe(frame);

  const onMove = (e: PointerEvent) => {
    const r = frame.getBoundingClientRect();
    pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (state.p > 0.001) request();
  };
  const onLeave = () => {
    pointer = null;
    if (state.p > 0.001) request();
  };
  if (mouse) {
    frame.addEventListener('pointermove', onMove);
    frame.addEventListener('pointerleave', onLeave);
  }

  measure();

  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
    io.disconnect();
    ro.disconnect();
    if (queued) cancelAnimationFrame(queued);
    frame.removeEventListener('pointermove', onMove);
    frame.removeEventListener('pointerleave', onLeave);
    ctx.clearRect(0, 0, w, h);
  };
}

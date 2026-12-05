'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { useSiteTheme } from '@/lib/theme';
import { MEDIA, lessMotion, matches } from '@/lib/media';

/**
 * Conway's Game of Life — the brand's "code × biology" motif
 * (rashad-brand-system/components/LifeGrid). 10px cells on a 12px pitch,
 * living cells in ink (paper on dark), one odd cell in red, dead cells as faint lines.
 * Runs ~7 generations/second, pauses off-screen, and draws one still frame
 * when the user prefers reduced motion.
 */

const PALETTE = {
  paper: { live: '#1B1A18', dead: '#DDD5C7', red: '#DB3A2B' },
  ink: { live: '#F3EEE4', dead: '#34312C', red: '#F0503F' },
} as const;

/** Imperative controls for an interactive grid (footer toolbar, easter egg). */
export type LifeGridController = {
  step: () => void;
  randomize: () => void;
  /** Words mode: jump to the next word. */
  next: () => void;
  clear: () => void;
};

type LifeGridProps = {
  theme?: 'paper' | 'ink';
  /** Fixed grid size; when omitted the grid fills its container. */
  cols?: number;
  rows?: number;
  /** Starting live cells as [col, row]; when omitted the grid is seeded randomly. */
  seed?: [number, number][];
  density?: number;
  fps?: number;
  /** Draw dead cells as faint squares. */
  showDead?: boolean;
  /** Opacity of live cells (use < 1 for backgrounds). */
  liveOpacity?: number;
  /** Override cell colours (e.g. on a coloured card). */
  colors?: { live: string; dead: string; red: string };
  /** Paint each living cell with one of these colours (stable per cell) instead of `live`. */
  palette?: string[];
  className?: string;
  /** Click or drag on the canvas to bring cells to life (or kill them). */
  interactive?: boolean;
  /** Stop the generations (drawing still works while paused). */
  paused?: boolean;
  /** Receives step / randomize / clear. */
  controllerRef?: RefObject<LifeGridController | null>;
  /**
   * Words mode: write each word in cells near the bottom, hold it, let Life slowly take it
   * apart, then write the next one. Works for Arabic too (the text is drawn by the browser).
   */
  words?: string[];
  /**
   * CSS selector of elements the cells must stay off (e.g. a title over the grid). Cells under
   * them, plus one cell around, are always dead: a sharp edge on the cell grid, no soft fade.
   */
  keepClear?: string;
};

const PITCH = 12;
const CELL = 10;

export function LifeGrid({
  theme = 'paper',
  cols: fixedCols,
  rows: fixedRows,
  seed,
  density = 0.18,
  fps = 7,
  showDead = false,
  liveOpacity = 1,
  colors: colorOverride,
  palette,
  className,
  interactive = false,
  paused = false,
  controllerRef,
  words,
  keepClear,
}: LifeGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Paper grids switch to the ink palette when the site is in dark mode.
  const siteTheme = useSiteTheme();
  const palTheme = theme === 'paper' && siteTheme === 'dark' ? 'ink' : theme;
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const colors = colorOverride ?? PALETTE[palTheme];
    const reduceMotion = lessMotion();
    let cols = 0;
    let rows = 0;
    let grid = new Uint8Array(0);
    let redIndex = -1;
    let generation = 0;
    let touched = false; // once someone draws or clears, leave their pattern alone
    let blocked: Uint8Array | null = null; // keepClear: cells that must stay dead
    const clearBlocked = () => {
      if (blocked) for (let i = 0; i < grid.length; i++) if (blocked[i]) grid[i] = 0;
    };
    const measureBlocked = () => {
      blocked = null;
      if (!keepClear) return;
      const box = canvas.getBoundingClientRect();
      const mask = new Uint8Array(cols * rows);
      document.querySelectorAll(keepClear).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const c0 = Math.max(0, Math.floor((r.left - box.left) / PITCH) - 1);
        const c1 = Math.min(cols - 1, Math.ceil((r.right - box.left) / PITCH));
        const r0 = Math.max(0, Math.floor((r.top - box.top) / PITCH) - 1);
        const r1 = Math.min(rows - 1, Math.ceil((r.bottom - box.top) / PITCH));
        for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) mask[y * cols + x] = 1;
      });
      blocked = mask;
    };

    const randomize = () => {
      grid = new Uint8Array(cols * rows);
      for (let i = 0; i < grid.length; i++) grid[i] = Math.random() < density ? 1 : 0;
    };

    let wordIndex = 0;
    let phase: 'hold' | 'live' = 'hold';
    let phaseTicks = 0;
    const HOLD_TICKS = Math.round(fps * 3.5); // the word stays still ~3.5s
    const LIVE_TICKS = 26; // then this many generations before the next word

    const writeWord = () => {
      grid = new Uint8Array(cols * rows);
      redIndex = -1;
      if (!words?.length) return;
      const off = document.createElement('canvas');
      off.width = cols;
      off.height = rows;
      const octx = off.getContext('2d');
      if (!octx) return;
      const family = getComputedStyle(document.body).fontFamily;
      // Try each word from the current one; skip words too long to read on this width.
      for (let tries = 0; tries < words.length; tries++) {
        const text = words[wordIndex % words.length];
        const rtl = /[\u0600-\u06FF]/.test(text);
        let size = Math.min(rtl ? 17 : 15, Math.floor(rows * 0.34));
        octx.font = `700 ${size}px ${family}`;
        while (size > 9 && octx.measureText(text).width > cols * 0.88) {
          size--;
          octx.font = `700 ${size}px ${family}`;
        }
        if (octx.measureText(text).width <= cols * 0.88) {
          octx.clearRect(0, 0, cols, rows);
          octx.direction = rtl ? 'rtl' : 'ltr';
          octx.textAlign = 'center';
          octx.textBaseline = 'alphabetic';
          octx.fillStyle = '#000';
          // Sit in the strongest (bottom) part of the grid, above the footer toolbar.
          octx.fillText(text, cols / 2, rows - (rtl ? 7 : 6));
          const data = octx.getImageData(0, 0, cols, rows).data;
          for (let i = 0; i < cols * rows; i++) grid[i] = data[i * 4 + 3] > 120 ? 1 : 0;
          return;
        }
        wordIndex++;
      }
    };

    const nextWord = () => {
      wordIndex++;
      phase = 'hold';
      phaseTicks = 0;
      writeWord();
    };

    const plant = () => {
      grid = new Uint8Array(cols * rows);
      seed!.forEach(([c, r]) => {
        if (c < cols && r < rows) grid[r * cols + c] = 1;
      });
    };

    const setup = () => {
      // Phones: a lower pixel density is plenty for 10px cells and much cheaper to paint.
      const dpr = Math.min(window.devicePixelRatio || 1, matches(MEDIA.desktop) ? 2 : 1.5);
      const nextCols = fixedCols ?? Math.max(1, Math.floor(canvas.clientWidth / PITCH));
      const nextRows = fixedRows ?? Math.max(1, Math.floor(canvas.clientHeight / PITCH));
      const sameSize = nextCols === cols && nextRows === rows && grid.length > 0;
      cols = nextCols;
      rows = nextRows;
      canvas.width = cols * PITCH * dpr;
      canvas.height = rows * PITCH * dpr;
      if (fixedCols) canvas.style.aspectRatio = `${cols} / ${rows}`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Phones fire resize when the URL bar hides; keep the cells (and any drawing) if the grid didn't change.
      measureBlocked();
      if (sameSize) return clearBlocked();
      if (words?.length) writeWord();
      else if (seed) plant();
      else randomize();
      clearBlocked();
    };

    const step = () => {
      const next = new Uint8Array(cols * rows);
      let alive = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let n = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              if (!dr && !dc) continue;
              const rr = (r + dr + rows) % rows; // the grid wraps around (torus)
              const cc = (c + dc + cols) % cols;
              n += grid[rr * cols + cc];
            }
          }
          const i = r * cols + c;
          const live = grid[i] ? n === 2 || n === 3 : n === 3;
          next[i] = live ? 1 : 0;
          alive += next[i];
        }
      }
      grid = next;
      clearBlocked();
      generation++;
      // A random field eventually settles; reseed it so the background stays alive.
      if (!seed && !words && !touched && (alive < grid.length * 0.03 || generation % 240 === 0)) {
        randomize();
        clearBlocked();
      }
      // The "odd one" cell: occasionally move the red cell to a living cell.
      if (generation % 14 === 0 || redIndex < 0 || !grid[redIndex]) {
        const living: number[] = [];
        grid.forEach((v, i) => v && living.push(i));
        redIndex = living.length ? living[Math.floor(Math.random() * living.length)] : -1;
      }
    };

    // Batched drawing: one path + one fill per colour (instead of one per cell),
    // which keeps the canvas cheap even for full-screen grids on phones.
    const draw = () => {
      ctx.clearRect(0, 0, cols * PITCH, rows * PITCH);
      const batches = new Map<string, number[]>();
      const add = (color: string, i: number) => {
        let list = batches.get(color);
        if (!list) batches.set(color, (list = []));
        list.push(i);
      };
      for (let i = 0; i < grid.length; i++) {
        if (grid[i]) {
          add(
            i === redIndex
              ? colors.red
              : palette
                ? palette[((i * 2654435761) % 4294967296) % palette.length]
                : colors.live,
            i,
          );
        } else if (showDead) {
          add(`dead:${colors.dead}`, i);
        }
      }
      batches.forEach((cells, key) => {
        const dead = key.startsWith('dead:');
        ctx.globalAlpha = dead ? 1 : liveOpacity;
        ctx.fillStyle = dead ? key.slice(5) : key;
        ctx.beginPath();
        for (const i of cells) {
          ctx.rect((i % cols) * PITCH + 1, Math.floor(i / cols) * PITCH + 1, CELL, CELL);
        }
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    };

    setup();
    draw();

    if (controllerRef) {
      controllerRef.current = {
        step: () => {
          touched = true;
          step();
          draw();
        },
        next: () => {
          touched = false;
          nextWord();
          draw();
        },
        randomize: () => {
          touched = false;
          randomize();
          draw();
        },
        clear: () => {
          touched = true;
          grid = new Uint8Array(cols * rows);
          redIndex = -1;
          draw();
        },
      };
    }

    // Drawing (taps on phones; vertical drags still scroll the page): the first cell decides whether this stroke paints life or death.
    let paintValue: 0 | 1 | null = null;
    const cellAt = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const c = Math.floor((e.clientX - rect.left) / PITCH);
      const r = Math.floor((e.clientY - rect.top) / PITCH);
      return c >= 0 && c < cols && r >= 0 && r < rows ? r * cols + c : -1;
    };
    const paint = (e: PointerEvent) => {
      const i = cellAt(e);
      if (i < 0 || paintValue === null || grid[i] === paintValue) return;
      grid[i] = paintValue;
      draw();
    };
    const onDown = (e: PointerEvent) => {
      const i = cellAt(e);
      if (i < 0) return;
      touched = true;
      paintValue = grid[i] ? 0 : 1;
      canvas.setPointerCapture(e.pointerId);
      paint(e);
    };
    const onMove = (e: PointerEvent) => {
      if (paintValue !== null) paint(e);
    };
    const onUp = () => {
      paintValue = null;
    };
    if (interactive) {
      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointercancel', onUp);
    }
    const removePointer = () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
    };

    // Background grids hold still for reduced motion; interactive ones only move when asked (Play).
    if (reduceMotion && !interactive) return removePointer;

    let visible = true;
    let timer = 0;
    const tick = () => {
      if (visible && !pausedRef.current && document.visibilityState === 'visible') {
        if (words?.length && !touched) {
          // Words mode: hold the word, then let it live for a while, then the next word.
          phaseTicks++;
          if (phase === 'hold') {
            if (phaseTicks >= HOLD_TICKS) {
              phase = 'live';
              phaseTicks = 0;
            }
          } else {
            step();
            if (phaseTicks >= LIVE_TICKS) nextWord();
          }
          draw();
        } else {
          step();
          draw();
        }
      }
      timer = window.setTimeout(tick, 1000 / fps);
    };
    timer = window.setTimeout(tick, 1000 / fps);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(canvas);

    const onResize = () => {
      if (fixedCols) return;
      setup();
      draw();
    };
    window.addEventListener('resize', onResize);

    return () => {
      clearTimeout(timer);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      removePointer();
      if (controllerRef) controllerRef.current = null;
    };
  }, [words, palTheme, fixedCols, fixedRows, seed, density, fps, showDead, liveOpacity, colorOverride, palette, interactive, controllerRef, keepClear]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={interactive ? { touchAction: 'pan-y', cursor: 'crosshair' } : undefined}
    />
  );
}

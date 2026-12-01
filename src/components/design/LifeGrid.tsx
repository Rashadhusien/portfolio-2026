'use client';

import { useEffect, useRef } from 'react';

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
}: LifeGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const colors = colorOverride ?? PALETTE[theme];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cols = 0;
    let rows = 0;
    let grid = new Uint8Array(0);
    let redIndex = -1;
    let generation = 0;

    const randomize = () => {
      grid = new Uint8Array(cols * rows);
      for (let i = 0; i < grid.length; i++) grid[i] = Math.random() < density ? 1 : 0;
    };

    const plant = () => {
      grid = new Uint8Array(cols * rows);
      seed!.forEach(([c, r]) => {
        if (c < cols && r < rows) grid[r * cols + c] = 1;
      });
    };

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cols = fixedCols ?? Math.max(1, Math.floor(canvas.clientWidth / PITCH));
      rows = fixedRows ?? Math.max(1, Math.floor(canvas.clientHeight / PITCH));
      canvas.width = cols * PITCH * dpr;
      canvas.height = rows * PITCH * dpr;
      if (fixedCols) canvas.style.aspectRatio = `${cols} / ${rows}`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (seed) plant();
      else randomize();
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
      generation++;
      // A random field eventually settles; reseed it so the background stays alive.
      if (!seed && (alive < grid.length * 0.03 || generation % 240 === 0)) randomize();
      // The "odd one" cell: occasionally move the red cell to a living cell.
      if (generation % 14 === 0 || redIndex < 0 || !grid[redIndex]) {
        const living: number[] = [];
        grid.forEach((v, i) => v && living.push(i));
        redIndex = living.length ? living[Math.floor(Math.random() * living.length)] : -1;
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, cols * PITCH, rows * PITCH);
      for (let i = 0; i < grid.length; i++) {
        const x = (i % cols) * PITCH + 1;
        const y = Math.floor(i / cols) * PITCH + 1;
        if (grid[i]) {
          ctx.globalAlpha = liveOpacity;
          ctx.fillStyle =
            i === redIndex
              ? colors.red
              : palette
                ? palette[(i * 2654435761) % 4294967296 % palette.length]
                : colors.live;
        } else if (showDead) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = colors.dead;
        } else continue;
        ctx.beginPath();
        ctx.roundRect(x, y, CELL, CELL, 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    setup();
    draw();
    if (reduceMotion) return;

    let visible = true;
    let timer = 0;
    const tick = () => {
      if (visible && document.visibilityState === 'visible') {
        step();
        draw();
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
    };
  }, [theme, fixedCols, fixedRows, seed, density, fps, showDead, liveOpacity, colorOverride, palette]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}

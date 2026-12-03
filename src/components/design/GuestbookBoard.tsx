'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { leaveCell, type GuestbookState } from '@/lib/actions/guestbook';
import { cleanName, COLS, nameProblem, NAME_MAX, ROWS, type GuestCell } from '@/lib/guestbook';
import { useDict } from '@/lib/i18n-client';
import { lessMotion } from '@/lib/media';

const MINE_KEY = 'guestbook:cell'; // "x,y" of the visitor's own cell, on this device
const STEP_MS = 160; // ~6 generations a second
const key = (x: number, y: number) => `${x},${y}`;
/** Changes whenever the set of cells does (not only their number). */
const signature = (cells: GuestCell[]) => cells.map((c) => key(c.x, c.y)).join(' ');

/**
 * The guestbook board: every visitor's cell is always alive and keeps its colour; between them
 * Conway's Game of Life runs, so new cells are born where visitors' cells meet and fade where
 * they are alone. Below it, the form to leave your own cell and the list of names.
 */
export function GuestbookBoard({ initial }: { initial: GuestCell[] }) {
  'use memo';
  const { ui, locale } = useDict();
  const t = ui.guestbook;
  const [state, action, pending] = useActionState<GuestbookState, FormData>(leaveCell, { status: 'idle' });
  const [startedAt, setStartedAt] = useState('');
  const [mine, setMine] = useState<string | null>(null);
  const [picked, setPicked] = useState<GuestCell | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const added = state.status === 'ok' && !initial.some((c) => c.x === state.cell.x && c.y === state.cell.y);
  const cells = added ? [state.cell, ...initial] : initial;
  const myKey = state.status === 'ok' ? key(state.cell.x, state.cell.y) : mine;
  const cellsKey = signature(cells);
  const myCell = cells.find((c) => key(c.x, c.y) === myKey) ?? null;

  useEffect(() => {
    // After the first paint: when the form was shown (bots post instantly) and this device's cell.
    const id = setTimeout(() => {
      setStartedAt(String(Date.now()));
      setMine(localStorage.getItem(MINE_KEY));
    }, 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (state.status === 'ok') localStorage.setItem(MINE_KEY, key(state.cell.x, state.cell.y));
  }, [state]);

  // --- The board ------------------------------------------------------------------------------
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const live = useRef({ cells, myKey, pickedKey: picked ? key(picked.x, picked.y) : null });
  useEffect(() => {
    live.current = { cells, myKey, pickedKey: picked ? key(picked.x, picked.y) : null };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let wild = new Uint8Array(COLS * ROWS);
    let next = new Uint8Array(COLS * ROWS);
    let anchors = new Uint8Array(COLS * ROWS);
    let colours: string[] = [];
    let pitch = 10;
    let palette = readPalette();
    let generation = 0;

    function readPalette() {
      const cs = getComputedStyle(document.documentElement);
      const v = (n: string, f: string) => cs.getPropertyValue(n).trim() || f;
      return {
        dead: v('--color-line', '#ddd5c7'),
        wild: v('--color-ink', '#1b1a18'),
        ring: v('--color-ink', '#1b1a18'),
        visitor: [v('--color-teal', '#2a8275'), v('--color-red', '#d93a2b'), v('--color-mustard', '#e8b23a')],
      };
    }

    /** Visitor cells → anchors, and a little life seeded around each one. */
    function syncAnchors(seed: boolean) {
      anchors = new Uint8Array(COLS * ROWS);
      colours = [];
      for (const c of live.current.cells) {
        const i = c.y * COLS + c.x;
        anchors[i] = 1;
        // Stable colour per name.
        let h = 0;
        for (const ch of c.name) h = (h * 31 + ch.charCodeAt(0)) | 0;
        colours[i] = palette.visitor[Math.abs(h) % palette.visitor.length];
        if (seed) sprinkle(c.x, c.y, 0.4);
      }
    }

    function sprinkle(cx: number, cy: number, density: number) {
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++) {
          const x = (cx + dx + COLS) % COLS;
          const y = (cy + dy + ROWS) % ROWS;
          if (Math.random() < density) wild[y * COLS + x] = 1;
        }
    }

    function step() {
      for (let y = 0; y < ROWS; y++)
        for (let x = 0; x < COLS; x++) {
          let n = 0;
          for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++) {
              if (!dx && !dy) continue;
              const j = ((y + dy + ROWS) % ROWS) * COLS + ((x + dx + COLS) % COLS);
              n += wild[j] | anchors[j];
            }
          const i = y * COLS + x;
          next[i] = !anchors[i] && (n === 3 || (n === 2 && wild[i])) ? 1 : 0;
        }
      [wild, next] = [next, wild];
      // Now and then, a visitor "breathes" new life around their cell, so the board never goes still.
      generation++;
      const cells = live.current.cells;
      if (cells.length && generation % 6 === 0) {
        const c = cells[(Math.random() * cells.length) | 0];
        sprinkle(c.x, c.y, 0.3);
      }
    }

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const width = canvas!.clientWidth;
      pitch = width / COLS;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(pitch * ROWS * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function draw() {
      const { myKey, pickedKey } = live.current;
      const gap = Math.max(1, pitch * 0.14);
      const size = pitch - gap;
      ctx.clearRect(0, 0, pitch * COLS, pitch * ROWS);
      for (let i = 0; i < COLS * ROWS; i++) {
        const x = (i % COLS) * pitch;
        const y = Math.floor(i / COLS) * pitch;
        if (anchors[i]) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = colours[i];
        } else if (wild[i]) {
          ctx.globalAlpha = 0.35;
          ctx.fillStyle = palette.wild;
        } else {
          ctx.globalAlpha = 0.55;
          ctx.fillStyle = palette.dead;
        }
        ctx.fillRect(x, y, size, size);
      }
      ctx.globalAlpha = 1;
      for (const [k, width] of [
        [myKey, 2],
        [pickedKey, 1.5],
      ] as const) {
        if (!k) continue;
        const [cx, cy] = k.split(',').map(Number);
        ctx.strokeStyle = palette.ring;
        ctx.lineWidth = width;
        ctx.strokeRect(cx * pitch - 2, cy * pitch - 2, size + 4, size + 4);
      }
    }

    syncAnchors(true);
    resize();

    let raf = 0;
    let last = 0;
    let visible = false;
    let known = signature(live.current.cells);
    const still = lessMotion();
    function frame(now: number) {
      raf = 0;
      const current = signature(live.current.cells);
      if (current !== known) {
        known = current;
        syncAnchors(false);
        const newest = live.current.cells[0];
        if (newest) sprinkle(newest.x, newest.y, 0.5);
      }
      if (!still && now - last >= STEP_MS) {
        last = now;
        step();
      }
      draw();
      if (visible && !document.hidden && !still) raf = requestAnimationFrame(frame);
    }
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const onVisibility = () => !document.hidden && visible && wake();
    document.addEventListener('visibilitychange', onVisibility);
    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
      syncAnchors(false);
      wake();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    // Redraw when the ring moves (picked cell, own cell), even with motion off.
    const redraw = () => wake();
    canvas.addEventListener('guestbook:redraw', redraw);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      themeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('guestbook:redraw', redraw);
    };
  }, []);

  useEffect(() => {
    canvasRef.current?.dispatchEvent(new Event('guestbook:redraw'));
  }, [cellsKey, myKey, picked]);

  /** A tap picks the nearest visitor cell (within two cells), so small cells are easy to hit. */
  function pick(e: React.PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const p = r.width / COLS;
    const gx = (e.clientX - r.left) / p - 0.5;
    const gy = (e.clientY - r.top) / p - 0.5;
    let best: GuestCell | null = null;
    let bestD = 2.5;
    for (const c of cells) {
      const d = Math.hypot(c.x - gx, c.y - gy);
      if (d < bestD) {
        best = c;
        bestD = d;
      }
    }
    setPicked(best);
  }

  // --- Form ------------------------------------------------------------------------------------
  const serverError =
    state.status === 'error' ? (t.errors as Record<string, string>)[state.code] ?? t.errors.failed : null;
  const error = localError ?? serverError;
  const fmt = new Intl.NumberFormat(ui.dateLocale);

  return (
    <section className="mt-10 mb-16 md:mt-14">
      <div className="mx-auto max-w-4xl">
        <div className="text-ink-muted mb-3 flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs uppercase">
          <span>{t.count(cells.length).replace(String(cells.length), fmt.format(cells.length))}</span>
          <span aria-live="polite" className="text-ink normal-case">
            {picked ? (
              <>
                <bdi className="font-semibold">{picked.name}</bdi>
                {key(picked.x, picked.y) === myKey && <> · {t.yours}</>}
              </>
            ) : cells.length ? (
              <span className="text-ink-muted">{t.hint}</span>
            ) : (
              <span className="text-ink-muted">{t.empty}</span>
            )}
          </span>
        </div>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={t.board(cells.length)}
          onPointerDown={pick}
          className="block aspect-[36/20] w-full cursor-pointer touch-manipulation"
        />

        {myCell ? (
          <p className="bg-teal mt-8 rounded-[var(--radius-cam)] p-6 text-lg text-white md:p-8">
            {t.welcome(myCell.name)}
          </p>
        ) : (
          <form
            action={action}
            onSubmit={(e) => {
              const name = cleanName(String(new FormData(e.currentTarget).get('name') ?? ''));
              const problem = nameProblem(name);
              setLocalError(problem ? t.errors[problem] : null);
              if (problem) e.preventDefault();
            }}
            noValidate
            className="bg-paper-raised border-line mt-8 rounded-[var(--radius-cam)] border p-5 md:p-8"
          >
            <input type="hidden" name="startedAt" value={startedAt} />
            <input type="hidden" name="locale" value={locale} />
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <label htmlFor="guestbook-name" className="text-ink-muted mb-2 block font-mono text-xs tracking-wider uppercase">
              {t.name}
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="guestbook-name"
                name="name"
                required
                maxLength={NAME_MAX + 6}
                autoComplete="nickname"
                placeholder={t.placeholder}
                defaultValue={state.status === 'error' ? state.name : undefined}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'guestbook-error' : 'guestbook-privacy'}
                className="border-line bg-paper min-h-12 w-full min-w-0 flex-1 rounded-full border px-5 text-base"
              />
              <button
                type="submit"
                disabled={pending}
                className="bg-red text-on-red min-h-12 shrink-0 rounded-full px-6 font-semibold disabled:opacity-60"
              >
                {pending ? t.sending : t.submit}
              </button>
            </div>
            {error ? (
              <p id="guestbook-error" role="alert" className="text-red-ink mt-3 text-sm">
                {error}
              </p>
            ) : (
              <p id="guestbook-privacy" className="text-ink-muted mt-3 text-sm">
                {t.privacy}
              </p>
            )}
          </form>
        )}

        {cells.length > 0 && (
          <div className="mt-12">
            <h2 className="text-ink-muted font-mono text-xs tracking-wider uppercase">{t.list}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {cells.slice(0, 80).map((c) => (
                <li key={key(c.x, c.y)}>
                  <button
                    type="button"
                    onClick={() => setPicked(c)}
                    aria-pressed={picked === c}
                    className={`border-line min-h-11 rounded-full border px-4 text-sm ${
                      key(c.x, c.y) === myKey ? 'bg-teal border-transparent text-white' : 'hover-surface'
                    }`}
                  >
                    <bdi>{c.name}</bdi>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

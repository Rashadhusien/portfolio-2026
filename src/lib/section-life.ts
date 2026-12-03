/**
 * Desktop only: a small Game of Life badge in the bottom start corner (the chat button has the end one). While a home-page section is
 * in view, its live cells gather into that section's icon; when the section leaves, the icon is
 * let go and dissolves back into Life. Loaded on demand by <SectionLife> (never on phones).
 *
 * Cheap on purpose: a 24×24 board (576 cells, 6px each), Life steps ~9 times a second, drawing only while
 * something is visible, and the loop sleeps when nothing is (or the tab is hidden).
 */

const N = 24; // board is N×N cells
const CELL = 6; // px, including the gap: a small badge in the corner
const GAP = 1;
const STEP_MS = 110; // Life generation

// 13×13 icons, '#' = cell. Drawn centred on the board.
const ICONS: Record<string, string[]> = {
  // </>  services: what I build
  services: [
    '.............',
    '.............',
    '...#.....#...',
    '..#...#...#..',
    '.#...#.....#.',
    '#....#......#',
    '#...#.......#',
    '#...#.......#',
    '.#..#......#.',
    '..##......#..',
    '...#.....#...',
    '.............',
    '.............',
  ],
  // a browser window: projects
  works: [
    '#############',
    '#.#.#.......#',
    '#############',
    '#...........#',
    '#.####......#',
    '#.####..###.#',
    '#.####......#',
    '#.####..###.#',
    '#...........#',
    '#.#########.#',
    '#...........#',
    '#############',
    '.............',
  ],
  // a person: about
  'about-me-section': [
    '.....###.....',
    '....#####....',
    '....#####....',
    '....#####....',
    '.....###.....',
    '.............',
    '...#######...',
    '..#########..',
    '.###########.',
    '.###########.',
    '.###########.',
    '.............',
    '.............',
  ],
  // a briefcase: experience
  experience: [
    '.............',
    '....#####....',
    '....#...#....',
    '#############',
    '#...........#',
    '#...........#',
    '######.######',
    '#.....#.....#',
    '#...........#',
    '#...........#',
    '#############',
    '.............',
    '.............',
  ],
  // quote marks: testimonials
  'testimonials-section': [
    '.............',
    '.###....###..',
    '#####..#####.',
    '#####..#####.',
    '#####..#####.',
    '.####...####.',
    '...##.....##.',
    '..##.....##..',
    '.##.....##...',
    '.............',
    '.............',
    '.............',
    '.............',
  ],
  // an envelope: contact
  'contact-section': [
    '.............',
    '.............',
    '#############',
    '##.........##',
    '#.#.......#.#',
    '#..#.....#..#',
    '#...#...#...#',
    '#....###....#',
    '#...........#',
    '#############',
    '.............',
    '.............',
    '.............',
  ],
};
export const SECTION_IDS = Object.keys(ICONS);

const iconCells = (rows: string[]) => {
  const off = Math.floor((N - rows.length) / 2);
  const cells: number[] = [];
  rows.forEach((row, y) => [...row].forEach((c, x) => c === '#' && cells.push((y + off) * N + x + off)));
  return cells;
};
const ICON_CELLS = Object.fromEntries(Object.entries(ICONS).map(([k, v]) => [k, iconCells(v)]));

export function startSectionLife(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const size = N * CELL;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  ctx.scale(dpr, dpr);

  let alive = new Uint8Array(N * N);
  let next = new Uint8Array(N * N);
  const shown = new Float32Array(N * N); // drawn opacity, eased toward the target
  const lockAt = new Float32Array(N * N).fill(Infinity); // when each icon cell joins the icon
  let locked: number[] = [];
  let active: string | null = null;
  let palette = readPalette();

  function readPalette() {
    const cs = getComputedStyle(document.documentElement);
    const get = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
    return {
      wild: get('--color-ink-muted', '#5c564d'),
      icon: [get('--color-teal', '#2a8577'), get('--color-red', '#d93a2b'), get('--color-mustard', '#e8b23a')],
    };
  }

  /** A section came into view: its icon gathers from the middle outwards. */
  function show(id: string | null) {
    if (id === active) return;
    active = id;
    canvas.dataset.on = id ? '1' : '0'; // the badge fades in only while a section is showing
    lockAt.fill(Infinity);
    locked = id ? ICON_CELLS[id] ?? [] : [];
    const now = performance.now();
    const c = (N - 1) / 2;
    for (const i of locked) {
      const d = Math.hypot((i % N) - c, Math.floor(i / N) - c);
      lockAt[i] = now + d * 45 + Math.random() * 260;
    }
    // Seed some life around it so the icon is born from cells, not from nothing.
    if (id) for (let i = 0; i < N * N; i++) if (Math.random() < 0.16) alive[i] = 1;
    wake();
  }

  function step(now: number) {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        let n = 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            n += alive[((y + dy + N) % N) * N + ((x + dx + N) % N)];
          }
        const i = y * N + x;
        next[i] = n === 3 || (n === 2 && alive[i]) ? 1 : 0;
      }
    }
    [alive, next] = [next, alive];
    // Icon cells that have "arrived" stay alive; the rest keep living by the rules.
    for (const i of locked) if (now >= lockAt[i]) alive[i] = 1;
    // Keep a little life going while a section is showing.
    if (active && Math.random() < 0.5) alive[(Math.random() * N * N) | 0] = 1;
  }

  function draw(now: number) {
    ctx.clearRect(0, 0, size, size);
    let visible = false;
    for (let i = 0; i < N * N; i++) {
      const isIcon = now >= lockAt[i];
      const target = isIcon ? 0.95 : alive[i] ? (active ? 0.3 : 0.15) : 0;
      shown[i] += (target - shown[i]) * (target > shown[i] ? 0.35 : 0.12);
      if (shown[i] < 0.02) continue;
      visible = true;
      ctx.globalAlpha = shown[i];
      ctx.fillStyle = isIcon ? palette.icon[(i * 7) % 3] : palette.wild;
      ctx.fillRect((i % N) * CELL, Math.floor(i / N) * CELL, CELL - GAP, CELL - GAP);
    }
    ctx.globalAlpha = 1;
    return visible;
  }

  let raf = 0;
  let last = 0;
  let running = false;
  function frame(now: number) {
    if (now - last >= STEP_MS) {
      last = now;
      step(now);
    }
    const visible = draw(now);
    // Sleep once nothing is showing and no section is active.
    if (!visible && !active) {
      running = false;
      return;
    }
    raf = requestAnimationFrame(frame);
  }
  function wake() {
    if (running || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }
  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      running = false;
    } else wake();
  };
  document.addEventListener('visibilitychange', onVisibility);

  // Theme switch: re-read the colours.
  const themeObserver = new MutationObserver(() => (palette = readPalette()));
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // The section in the middle band of the screen is the active one.
  const inView = new Set<string>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) inView.add(e.target.id);
        else inView.delete(e.target.id);
      }
      show(SECTION_IDS.find((id) => inView.has(id)) ?? null);
    },
    { rootMargin: '-45% 0px -45% 0px' },
  );
  for (const id of SECTION_IDS) {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  }

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    themeObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
  };
}

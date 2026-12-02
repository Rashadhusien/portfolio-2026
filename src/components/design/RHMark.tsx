/**
 * Rashad Hussein brand mark: a pixel "R" built from Life-grid cells.
 * The red cell is the cursor. Source: rashad-brand-system/assets/Logos/rh-mark.svg
 * Clear space: two cells on every side. Never recolour or stretch.
 */

// [column, row] of each ink cell on a 7×7 grid (12px pitch, 10px cells)
export const RH_CELLS: [number, number][] = [
  [0, 0], [1, 0], [2, 0], [3, 0],
  [0, 1], [4, 1],
  [0, 2], [4, 2],
  [0, 3], [1, 3], [2, 3], [3, 3],
  [0, 4], [2, 4],
  [0, 5], [3, 5],
  [0, 6], [4, 6],
];
export const RH_CURSOR: [number, number] = [6, 6];

type RHMarkProps = {
  /** "ink" = ink cells for paper backgrounds, "paper" = paper cells for dark backgrounds */
  variant?: 'ink' | 'paper';
  blink?: boolean;
  className?: string;
  /** Class added to every cell (e.g. to animate the cells in). */
  cellClassName?: string;
  title?: string;
};

export function RHMark({
  variant = 'ink',
  blink = false,
  className,
  cellClassName,
  title,
}: RHMarkProps) {
  // 'ink' follows the theme (dark cells on paper, light cells in dark mode).
  const cell = variant === 'ink' ? 'var(--color-ink)' : '#F3EEE4';
  const cursor = variant === 'ink' ? 'var(--color-red)' : '#F0503F';
  return (
    <svg
      viewBox="0 0 82 82"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <g fill={cell}>
        {RH_CELLS.map(([c, r]) => (
          <rect
            key={`${c}-${r}`}
            x={c * 12}
            y={r * 12}
            width="10"
            height="10"
            rx="1"
            className={cellClassName}
          />
        ))}
      </g>
      <rect
        x={RH_CURSOR[0] * 12}
        y={RH_CURSOR[1] * 12}
        width="10"
        height="10"
        rx="1"
        fill={cursor}
        className={[blink ? 'rh-cursor-blink' : '', cellClassName ?? ''].join(' ').trim() || undefined}
      />
    </svg>
  );
}

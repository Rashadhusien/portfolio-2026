import { RH_CELLS, RH_CURSOR } from './RHMark';

/** Brand mark rendered for next/og (favicons, app icons). Paper background, ink cells, red cursor. */
export function Monogram({ size }: { size: number }) {
  const unit = (size * 0.62) / 82; // mark takes ~62% of the icon, rest is clear space
  const offset = (size - 82 * unit) / 2;
  const cell = (c: number, r: number, color: string) => (
    <div
      key={`${c}-${r}`}
      style={{
        position: 'absolute',
        left: offset + c * 12 * unit,
        top: offset + r * 12 * unit,
        width: 10 * unit,
        height: 10 * unit,
        borderRadius: unit,
        background: color,
      }}
    />
  );
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#F3EEE4' }}>
      {RH_CELLS.map(([c, r]) => cell(c, r, '#1B1A18'))}
      {cell(RH_CURSOR[0], RH_CURSOR[1], '#DB3A2B')}
    </div>
  );
}

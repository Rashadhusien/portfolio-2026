/** Shared "RH" monogram used for favicons and app icons (rendered with next/og). */
export function Monogram({ size }: { size: number }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0B0B0A',
        color: '#e8e8df',
        fontSize: size * 0.46,
        fontWeight: 800,
        letterSpacing: -size * 0.03,
      }}
    >
      <span>R</span>
      <span style={{ color: '#9b9c7f' }}>H</span>
    </div>
  );
}

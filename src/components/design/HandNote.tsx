/**
 * Hand-drawn "line boil" arrow + note (rashad-brand-system/assets/Motifs/hand-arrow.svg).
 * Three slightly different drawings swap every ~130ms so the line trembles like
 * hand-drawn animation. One hand note per frame/section at most.
 */

const frames = [
  { line: 'M12 96 C 48 40, 108 26, 172 40', head: 'M150 22 L 174 41 L 148 58' },
  { line: 'M14 94 C 50 42, 106 24, 170 42', head: 'M149 24 L 172 42 L 147 59' },
  { line: 'M11 97 C 46 38, 110 28, 173 39', head: 'M151 21 L 175 40 L 149 57' },
];

type HandNoteProps = {
  text: string;
  className?: string;
  /** Rotate/flip the arrow to point where it's needed. */
  arrowClassName?: string;
};

export function HandNote({ text, className, arrowClassName }: HandNoteProps) {
  return (
    <div className={`text-red-ink pointer-events-none flex items-end gap-1 select-none ${className ?? ''}`}>
      <span className="font-hand text-2xl leading-none font-semibold md:text-3xl">{text}</span>
      <svg
        viewBox="0 0 200 120"
        aria-hidden="true"
        className={`line-boil h-10 w-16 md:h-12 md:w-20 ${arrowClassName ?? ''}`}
        fill="none"
        stroke="#DB3A2B"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {frames.map((f, i) => (
          <g key={i}>
            <path d={f.line} />
            <path d={f.head} />
          </g>
        ))}
      </svg>
    </div>
  );
}

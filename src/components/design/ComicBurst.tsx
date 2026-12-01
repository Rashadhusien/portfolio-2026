/**
 * Comic burst (rashad-brand-system/assets/Motifs/burst.svg).
 * Red-and-white starburst with an ink outline. Use ONCE per page at most.
 */
export function ComicBurst({ text, className }: { text: string; className?: string }) {
  return (
    <div className={`relative grid place-items-center ${className ?? ''}`}>
      <svg viewBox="0 0 200 160" aria-hidden="true" className="absolute inset-0 size-full">
        <polygon
          points="100,6 116,44 152,18 142,58 192,56 152,82 186,116 138,106 140,152 108,120 82,156 76,114 30,134 52,96 8,80 54,66 26,28 72,44 78,8"
          fill="#DB3A2B"
          stroke="#1B1A18"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <polygon
          points="100,28 112,56 138,40 130,68 166,68 136,86 160,108 126,102 126,134 104,110 86,136 82,106 50,118 66,92 34,82 66,72 48,46 80,58"
          fill="#FFFFFF"
          stroke="#1B1A18"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-ink relative max-w-[60%] -rotate-6 text-center text-base leading-none font-bold lg:text-xl">
        {text}
      </span>
    </div>
  );
}

/** Lightweight spinning wireframe globe (replaces the Lottie animation). */
export function Globe({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`block ${className ?? ''}`}>
      <span className="@container relative block size-full">
        <svg viewBox="0 0 100 100" className="size-full" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="50" cy="50" r="40" />
          <ellipse cx="50" cy="50" rx="40" ry="14" />
          <line x1="10" y1="50" x2="90" y2="50" />
          <path d="M18 30 H82 M18 70 H82" opacity="0.6" />
        </svg>
        {/* Spinning meridians: rings on the same 80% circle as the svg, stroke scaled to match. */}
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="globe-meridian absolute inset-[10%] rounded-full border-current [border-width:1.5cqw]"
            style={{ animationDelay: `${-i * 2}s` }}
          />
        ))}
      </span>
    </span>
  );
}

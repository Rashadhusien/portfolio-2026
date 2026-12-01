/** Lightweight spinning wireframe globe (replaces the Lottie animation). */
export function Globe({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <circle cx="50" cy="50" r="40" />
      <ellipse cx="50" cy="50" rx="40" ry="14" />
      <line x1="10" y1="50" x2="90" y2="50" />
      <path d="M18 30 H82 M18 70 H82" opacity="0.6" />
      {[0, 1, 2].map((i) => (
        <ellipse
          key={i}
          cx="50"
          cy="50"
          rx="40"
          ry="40"
          className="globe-meridian"
          style={{ animationDelay: `${-i * 2}s` }}
        />
      ))}
    </svg>
  );
}

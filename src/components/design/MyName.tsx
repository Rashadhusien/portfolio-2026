'use client';

import { useDict } from '@/lib/i18n-client';

export function MyName({ className }: { className?: string }) {
  const { site, locale } = useDict();
  // Arabic letters join, so the Arabic name animates as one piece.
  const letters = locale === 'ar' ? [site.shortName] : site.shortName.toUpperCase().split('');
  return (
    <>
      <h1 className="sr-only">
        {site.name} - {site.nameAr}
      </h1>
      <h2 className="sr-only">
        {site.role} - {site.roleAr}
      </h2>
      <p
        id="hero-name"
        aria-hidden="true"
        className={`font-display text-ink flex overflow-clip pr-[0.08em] text-[clamp(4rem,min(16vw,30svh),22rem)] leading-[0.82] font-semibold tracking-[-0.04em] ${className ?? ''}`}
      >
        {letters.map((l, i) => (
          <span key={i} className="hero-letter inline-block translate-y-full will-change-transform">
            {l}
          </span>
        ))}
      </p>
    </>
  );
}

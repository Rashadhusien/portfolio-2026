'use client';

import { useDict } from '@/lib/i18n-client';

export function MyName({ className }: { className?: string }) {
  const { site, locale } = useDict();
  const isAr = locale === 'ar';
  // Arabic letters join, so the Arabic name animates word by word (full name: رشاد حسين).
  const letters = isAr ? site.name.split(' ') : site.shortName.toUpperCase().split('');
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
        className={`font-display text-ink flex overflow-clip font-semibold ${
          isAr
            ? 'gap-[0.25em] text-[clamp(3rem,min(10.5vw,20svh),14rem)]'
            : 'pr-[0.08em] text-[clamp(4rem,min(16vw,30svh),22rem)] leading-[0.82] tracking-[-0.04em]'
        } ${className ?? ''}`}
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

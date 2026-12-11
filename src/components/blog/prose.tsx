import type { ComponentProps, ReactNode } from 'react';

/*
 * How Markdown looks on the site (blog posts, and episode lessons). Used by src/lib/markdown.
 * Only these elements can come out of Markdown: raw HTML is dropped before it gets here.
 */

/** Links: site paths, #anchors, https/http and mailto. Anything else is plain text. */
export function safeLink(href: string | undefined): string | null {
  if (!href) return null;
  const h = href.trim();
  if (/^\/(?!\/)/.test(h) || h.startsWith('#')) return h;
  if (/^(https?:\/\/|mailto:)/i.test(h)) return h;
  return null;
}

/** Pictures: the site's own /images, or uploads in Vercel Blob. */
export function safeImage(src: unknown): string | null {
  if (typeof src !== 'string') return null;
  if (/^\/images\/[\w./-]+$/.test(src) && !src.includes('..')) return src;
  if (/^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/[\w./%-]+$/i.test(src)) return src;
  return null;
}

const CALLOUT: Record<string, { label: string; className: string; icon: string }> = {
  note: { label: 'Note', className: 'border-teal bg-teal-soft', icon: 'ℹ' },
  tip: { label: 'Tip', className: 'border-mustard bg-mustard/25', icon: '✦' },
  warning: { label: 'Careful', className: 'border-red bg-red-soft', icon: '!' },
};

function Callout({ kind, children }: { kind: string; children: ReactNode }) {
  const c = CALLOUT[kind] ?? CALLOUT.note;
  return (
    <aside role="note" data-callout={kind} className={`text-ink my-8 rounded-[var(--radius-card)] border-s-4 px-5 py-1 ${c.className}`}>
      <span aria-hidden className="float-start me-2 mt-5 font-mono text-sm font-semibold">
        {c.icon}
      </span>
      {children}
    </aside>
  );
}

export const proseComponents = {
  h2: (props: ComponentProps<'h2'>) => <h2 className="heading-3 mt-14 mb-4 leading-tight font-semibold" {...props} />,
  h3: (props: ComponentProps<'h3'>) => <h3 className="heading-4 font-display mt-10 mb-3 leading-snug font-semibold" {...props} />,
  h4: (props: ComponentProps<'h4'>) => <h4 className="mt-8 mb-2 text-lg font-semibold" {...props} />,
  p: (props: ComponentProps<'p'>) => <p className="my-5 text-lg leading-relaxed" {...props} />,
  a: ({ href, children, ...props }: ComponentProps<'a'>) => {
    const safe = safeLink(href);
    if (!safe) return <span>{children}</span>;
    const external = /^https?:/i.test(safe);
    return (
      <a
        href={safe}
        className="text-red-ink decoration-red/40 hover:decoration-red underline underline-offset-4"
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...props}
      >
        {children}
      </a>
    );
  },
  img: ({ src, alt, title }: ComponentProps<'img'>) => {
    const safe = safeImage(src);
    if (!safe) return null;
    // Inside a paragraph, so spans (a figure there would be invalid HTML).
    return (
      <span className="my-8 block">
        {/* eslint-disable-next-line @next/next/no-img-element -- sizes are unknown for written posts */}
        <img src={safe} alt={alt ?? ''} loading="lazy" decoding="async" className="border-line w-full rounded-[var(--radius-card)] border" />
        {title && <span className="text-ink-muted mt-2 block text-center text-sm">{title}</span>}
      </span>
    );
  },
  ul: (props: ComponentProps<'ul'>) => <ul className="my-5 list-disc space-y-2 ps-6 text-lg leading-relaxed marker:text-red" {...props} />,
  ol: (props: ComponentProps<'ol'>) => <ol className="my-5 list-decimal space-y-2 ps-6 text-lg leading-relaxed marker:text-red-ink" {...props} />,
  blockquote: (props: ComponentProps<'blockquote'>) => (
    <blockquote className="border-red bg-paper-raised my-8 rounded-e-[var(--radius-card)] border-s-4 px-6 py-4 text-lg italic" {...props} />
  ),
  aside: ({ children, ...props }: ComponentProps<'aside'> & { 'data-callout'?: string }) => (
    <Callout kind={props['data-callout'] ?? 'note'}>{children}</Callout>
  ),
  hr: () => <hr className="border-line my-12" />,
  strong: (props: ComponentProps<'strong'>) => <strong className="font-semibold text-ink" {...props} />,
  table: (props: ComponentProps<'table'>) => (
    <div className="my-8 overflow-x-auto">
      <table className="w-full border-collapse text-start text-base" {...props} />
    </div>
  ),
  th: (props: ComponentProps<'th'>) => <th className="border-line border-b px-3 py-2 text-start font-semibold" {...props} />,
  td: (props: ComponentProps<'td'>) => <td className="border-line border-b px-3 py-2" {...props} />,
  // Code blocks come highlighted from rehype-pretty-code; this frames them.
  pre: (props: ComponentProps<'pre'>) => (
    <pre
      dir="ltr"
      className="bg-paper-raised border-line my-8 overflow-x-auto rounded-[var(--radius-card)] border p-5 font-mono text-sm leading-relaxed"
      {...props}
    />
  ),
  // ltr: math and code read left to right inside Arabic text.
  code: (props: ComponentProps<'code'>) => <code dir="ltr" className="font-mono text-[0.9em]" {...props} />,
};

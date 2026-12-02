import type { MDXComponents } from 'mdx/types';
import type { ComponentProps } from 'react';

/** Brand styling for blog posts written in MDX (src/content/blog). */
const components: MDXComponents = {
  h2: (props) => <h2 className="heading-3 mt-14 mb-4 leading-tight font-semibold" {...props} />,
  h3: (props) => <h3 className="heading-4 font-display mt-10 mb-3 leading-snug font-semibold" {...props} />,
  p: (props) => <p className="my-5 text-lg leading-relaxed" {...props} />,
  a: (props: ComponentProps<'a'>) => {
    const external = props.href?.startsWith('http');
    return (
      <a
        className="text-red-ink decoration-red/40 hover:decoration-red underline underline-offset-4"
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...props}
      />
    );
  },
  ul: (props) => <ul className="my-5 list-disc space-y-2 ps-6 text-lg leading-relaxed marker:text-red" {...props} />,
  ol: (props) => <ol className="my-5 list-decimal space-y-2 ps-6 text-lg leading-relaxed marker:text-red-ink" {...props} />,
  blockquote: (props) => (
    <blockquote className="border-red bg-paper-raised my-8 rounded-e-[var(--radius-card)] border-s-4 px-6 py-4 text-lg italic" {...props} />
  ),
  hr: () => <hr className="border-line my-12" />,
  strong: (props) => <strong className="font-semibold text-ink" {...props} />,
  table: (props) => (
    <div className="my-8 overflow-x-auto">
      <table className="w-full border-collapse text-start text-base" {...props} />
    </div>
  ),
  th: (props) => <th className="border-line border-b px-3 py-2 text-start font-semibold" {...props} />,
  td: (props) => <td className="border-line border-b px-3 py-2" {...props} />,
  // Code blocks come pre-highlighted from rehype-pretty-code; this just frames them.
  pre: (props) => (
    <pre
      dir="ltr"
      className="bg-paper-raised border-line my-8 overflow-x-auto rounded-[var(--radius-card)] border p-5 font-mono text-sm leading-relaxed"
      {...props}
    />
  ),
  code: (props) => <code className="font-mono text-[0.9em]" {...props} />,
};

export function useMDXComponents(): MDXComponents {
  return components;
}

import type { NextConfig } from 'next';
import createMDX from '@next/mdx';
import path from 'path';

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    globalNotFound: true,
  },
  turbopack: {
    root: path.join(__dirname),
  },
};

// Blog posts are MDX (src/content/blog). Plugins are passed by name so Turbopack can run them.
const withMDX = createMDX({
  options: {
    remarkPlugins: ['remark-gfm'],
    rehypePlugins: [
      'rehype-slug',
      ['rehype-pretty-code', { theme: { light: 'github-light', dark: 'github-dark-dimmed' }, keepBackground: false }],
    ],
  },
});

export default withMDX(nextConfig);

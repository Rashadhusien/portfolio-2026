import type { NextConfig } from 'next';
import createMDX from '@next/mdx';
import path from 'path';
import { baseHeaders, publicCsp } from './src/lib/security-headers';

const nextConfig: NextConfig = {
  // React Compiler, opt-in: only components marked 'use memo' (the interactive ones that re-render)
  // are compiled. Compiling everything added ~13 KB gz per page for components that render once.
  reactCompiler: { compilationMode: 'annotation' },
  images: {
    formats: ['image/avif', 'image/webp'],
    // Project screenshots uploaded from the dashboard.
    remotePatterns: [{ protocol: 'https', hostname: '*.public.blob.vercel-storage.com' }],
  },
  experimental: {
    globalNotFound: true,
  },
  async headers() {
    return [
      { source: '/:path*', headers: baseHeaders },
      // Public pages; /admin gets its own strict CSP from src/proxy.ts.
      { source: '/((?!admin|api/).*)', headers: [{ key: 'Content-Security-Policy', value: publicCsp }] },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
  poweredByHeader: false,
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

import type { NextConfig } from 'next';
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
  // The blog's .md files are read at run time (import button, hourly refresh), so ship them with the server.
  outputFileTracingIncludes: { '/**': ['./src/content/blog/**/*.md'] },
  poweredByHeader: false,
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;

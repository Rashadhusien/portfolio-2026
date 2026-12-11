import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import { fontsEn } from '@/fonts/en';
import { site } from '@/lib/data.common';
import { themeInitScript } from '@/lib/theme';
import './admin.css';
import { Toaster } from '@/components/admin/ui/sonner';

// Its own root layout: none of the public site's JS (GSAP, Lenis, menus) loads here.
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'Admin', template: '%s · Admin' },
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F3EEE4' },
    { media: '(prefers-color-scheme: dark)', color: '#161513' },
  ],
};

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  return (
    <html lang="en" dir="ltr" className={fontsEn} suppressHydrationWarning>
      <body className="min-h-dvh bg-paper text-ink">
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {children}
        <Toaster />
      </body>
    </html>
  );
}

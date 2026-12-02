import type { Metadata, Viewport } from 'next';
import { RootDocument } from '@/components/RootDocument';
import { ArabicProvider } from '@/lib/i18n-ar';
import { buildMetadata } from '@/lib/metadata';
import { fontsAr } from '@/fonts/ar';
import '../globals.css';

export const metadata: Metadata = buildMetadata('ar', '/');

// Light by default; dark (the ink theme) when the visitor's system or toggle asks for it.
export const viewport: Viewport = {
  // Edge to edge on notched phones; fixed UI adds env(safe-area-inset-*) itself.
  viewportFit: 'cover',
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F3EEE4' },
    { media: '(prefers-color-scheme: dark)', color: '#161513' },
  ],
};

export default function ArabicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument locale="ar" fonts={fontsAr} Strings={ArabicProvider}>{children}</RootDocument>;
}

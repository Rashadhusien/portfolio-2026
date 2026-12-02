import type { Metadata, Viewport } from 'next';
import { RootDocument } from '@/components/RootDocument';
import { EnglishProvider } from '@/lib/i18n-en';
import { buildMetadata } from '@/lib/metadata';
import { fontsEn } from '@/fonts/en';
import '../globals.css';

export const metadata: Metadata = buildMetadata('en', '/');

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

export default function EnglishLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument locale="en" fonts={fontsEn} Strings={EnglishProvider}>{children}</RootDocument>;
}

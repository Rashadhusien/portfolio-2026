import type { Metadata, Viewport } from 'next';
import { RootDocument } from '@/components/RootDocument';
import { buildMetadata } from '@/lib/metadata';
import { fontsAr } from '@/fonts/ar';
import '../globals.css';

export const metadata: Metadata = buildMetadata('ar', '/');

export const viewport: Viewport = { colorScheme: 'only light', themeColor: '#F3EEE4' };

export default function ArabicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument locale="ar" fonts={fontsAr}>{children}</RootDocument>;
}

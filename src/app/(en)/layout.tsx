import type { Metadata, Viewport } from 'next';
import { RootDocument } from '@/components/RootDocument';
import { buildMetadata } from '@/lib/metadata';
import '../globals.css';

export const metadata: Metadata = buildMetadata('en', '/');

export const viewport: Viewport = { colorScheme: 'only light', themeColor: '#F3EEE4' };

export default function EnglishLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument locale="en">{children}</RootDocument>;
}

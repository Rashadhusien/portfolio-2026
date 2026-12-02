import type { Metadata } from 'next';
import { RootDocument } from '@/components/RootDocument';
import { NotFoundPage, notFoundMetadata } from '@/components/pages/NotFoundPage';
import { fontsNotFound } from '@/fonts/not-found';
import './globals.css';

// Unmatched URLs (the app has two root layouts, so it needs a global 404).
export const metadata: Metadata = notFoundMetadata('en');

export default function GlobalNotFound() {
  return (
    <RootDocument locale="en" fonts={fontsNotFound}>
      <NotFoundPage locale="en" bilingual />
    </RootDocument>
  );
}

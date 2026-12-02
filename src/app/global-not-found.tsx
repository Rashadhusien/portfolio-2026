import type { Metadata } from 'next';
import { RootDocument } from '@/components/RootDocument';
import { NotFoundPage, notFoundMetadata } from '@/components/pages/NotFoundPage';
import { fontsNotFound } from '@/fonts/not-found';
import { EnglishProvider } from '@/lib/i18n-en';
import './globals.css';

// Unmatched URLs (the app has two root layouts, so it needs a global 404).
export const metadata: Metadata = notFoundMetadata('en');

export default function GlobalNotFound() {
  return (
    <RootDocument locale="en" fonts={fontsNotFound} Strings={EnglishProvider}>
      <NotFoundPage locale="en" bilingual />
    </RootDocument>
  );
}

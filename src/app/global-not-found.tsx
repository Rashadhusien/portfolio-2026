import type { Metadata } from 'next';
import { RootDocument } from '@/components/RootDocument';
import { NotFoundPage, notFoundMetadata } from '@/components/pages/NotFoundPage';
import './globals.css';

// Unmatched URLs (the app has two root layouts, so it needs a global 404).
export const metadata: Metadata = notFoundMetadata('en');

export default function GlobalNotFound() {
  return (
    <RootDocument locale="en">
      <NotFoundPage locale="en" bilingual />
    </RootDocument>
  );
}

import type { Metadata } from 'next';
import { LenisProvider } from '@/components/providers/LenisProvider';
import { AppShell } from '@/components/AppShell';
import { site } from '@/lib/data';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.rashadhussein.com/'),
  title: `${site.name} — ${site.role}`,
  description: site.description,
  keywords: [
    'Rashad Hussein',
    'رشاد حسين',
    'full-stack developer',
    'Next.js developer',
    'React developer',
    'freelance web developer',
    'web developer Egypt',
    'مطور ويب',
    'مطور مواقع مصر',
    'GSAP animations',
    'portfolio',
  ],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  robots: { index: true, follow: true },
  openGraph: {
    title: `${site.name} — ${site.role}`,
    description: site.description,
    url: 'https://www.rashadhussein.com/',
    siteName: site.name,
    type: 'website',
    locale: 'en_US',
    images: [{ url: '/og-pic.webp', width: 1100, height: 1000 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${site.name} — ${site.role}`,
    description: site.description,
    images: ['/og-pic.webp'],
  },
  alternates: {
    canonical: 'https://www.rashadhussein.com/',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&display=swap"
          as="style"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&display=swap"
        />
        <meta name="color-scheme" content="only light" />
        <link rel="shortcut icon" href="/favicon.ico" type="image/x-icon" />
      </head>
      <body>
        <LenisProvider>
          <AppShell>{children}</AppShell>
        </LenisProvider>
      </body>
    </html>
  );
}

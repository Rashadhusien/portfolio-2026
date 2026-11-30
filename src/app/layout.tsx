import type { Metadata } from 'next';
import { LenisProvider } from '@/components/providers/LenisProvider';
import { AppShell } from '@/components/AppShell';
import { site, socialLinks } from '@/lib/data';
import { fontVariables } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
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
    url: site.url,
    siteName: site.name,
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${site.name} — ${site.role}`,
    description: site.description,
  },
  alternates: {
    canonical: '/',
  },
};

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  alternateName: site.nameAr,
  jobTitle: site.role,
  url: site.url,
  email: `mailto:${site.email}`,
  image: `${site.url}/images/profile.webp`,
  address: { '@type': 'PostalAddress', addressCountry: 'EG' },
  knowsAbout: ['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'GSAP', 'Tailwind CSS'],
  sameAs: socialLinks.filter((l) => !l.url.includes('wa.me')).map((l) => l.url),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="only light" />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c') }}
        />
        <LenisProvider>
          <AppShell>{children}</AppShell>
        </LenisProvider>
      </body>
    </html>
  );
}

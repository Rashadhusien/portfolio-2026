import type { Metadata } from 'next';
import NextLink from 'next/link';
import { site } from '@/lib/data';

export const metadata: Metadata = {
  title: `Page not found | ${site.name}`,
};

export default function NotFound() {
  return (
    <main
      id="app"
      className="common-padding! flex min-h-svh flex-col items-start justify-end gap-8 pb-[8vh]!"
    >
      <p className="heading-6 text-flax-smoke-500 font-mono uppercase">( Error 404 )</p>
      <h1 className="font-title! text-[28vw] leading-[0.8] font-bold -tracking-wider md:text-[20vw]">
        404.
      </h1>
      <p className="heading-4 max-w-[30ch] font-medium text-balance">
        This page doesn&apos;t exist — maybe it&apos;s still in {site.shortName}&apos;s
        backlog.
      </p>
      <NextLink
        href="/"
        className="bg-flax-smoke-950 text-flax-smoke-100 hover:bg-flax-smoke-700 rounded-full px-6 py-3 text-sm font-semibold uppercase transition-colors"
      >
        ← Back home
      </NextLink>
    </main>
  );
}

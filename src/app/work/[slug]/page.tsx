import type { Metadata } from 'next';
import Image from 'next/image';
import NextLink from 'next/link';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/design/Footer';
import { site, works } from '@/lib/data';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return works.map((w) => ({ slug: w.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const work = works.find((w) => w.slug === slug);
  if (!work) return {};
  const title = `${work.name} — Case study | ${site.name}`;
  return {
    title,
    description: work.summary,
    alternates: { canonical: `/work/${work.slug}` },
    openGraph: { title, description: work.summary, url: `${site.url}/work/${work.slug}` },
  };
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const index = works.findIndex((w) => w.slug === slug);
  if (index === -1) notFound();

  const work = works[index];
  const next = works[(index + 1) % works.length];

  const details = [
    { label: 'Year', value: work.year },
    { label: 'Type', value: work.category },
    { label: 'Role', value: work.role },
  ];

  return (
    <div id="app" className="relative min-h-full">
      <main className="common-padding! pt-28! md:pt-36!">
        <NextLink
          href="/#works"
          className="heading-6 text-flax-smoke-500 hover:text-flax-smoke-900 font-medium uppercase transition-colors"
        >
          ← All projects
        </NextLink>

        <header className="border-flax-smoke-300 mt-8 grid grid-cols-12 gap-y-8 border-b pb-10">
          <div className="col-span-full lg:col-span-8">
            <p className="heading-6 text-flax-smoke-500 font-mono uppercase">
              ( {String(index + 1).padStart(2, '0')} / {String(works.length).padStart(2, '0')} ) —
              Case study
            </p>
            <h1 className="heading-1-alt lg:heading-1 font-title! mt-4 leading-[0.9] font-bold uppercase">
              {work.name}
            </h1>
          </div>
          <div className="col-span-full flex items-end lg:col-span-4 lg:justify-end">
            <a
              href={work.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-flax-smoke-950 text-flax-smoke-100 hover:bg-flax-smoke-700 rounded-full px-6 py-3 text-sm font-semibold uppercase transition-colors"
            >
              Visit live site ↗
            </a>
          </div>
        </header>

        <section aria-label="Project preview" className="mt-10">
          <div className="flex-center relative aspect-video overflow-clip rounded-lg">
            <Image
              alt=""
              src={work.imageBg}
              fill
              sizes="100vw"
              className="object-cover"
              priority
            />
            <video
              autoPlay
              muted
              loop
              playsInline
              poster={`${work.video}-poster.webp`}
              aria-label={`${work.name} preview`}
              className="relative z-10 w-[85%] rounded-md shadow-2xl"
            >
              <source src={`${work.video}.webm`} type="video/webm" />
              <source src={`${work.video}.mp4`} type="video/mp4" />
            </video>
          </div>
        </section>

        <section className="mt-16 grid grid-cols-12 gap-y-12 md:gap-x-10">
          <dl className="col-span-full space-y-6 md:col-span-4">
            {details.map((d) => (
              <div key={d.label} className="border-flax-smoke-300 border-t pt-3">
                <dt className="text-flax-smoke-500 text-sm font-bold uppercase">{d.label}</dt>
                <dd className="heading-6 mt-1 font-medium">{d.value}</dd>
              </div>
            ))}
            <div className="border-flax-smoke-300 border-t pt-3">
              <dt className="text-flax-smoke-500 text-sm font-bold uppercase">Stack</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {work.tags.map((tag) => (
                  <span key={tag} className="border-flax-smoke-400 rounded-full border px-3 py-1 text-sm">
                    {tag}
                  </span>
                ))}
              </dd>
            </div>
          </dl>

          <div className="col-span-full space-y-10 md:col-span-7 md:col-start-6">
            <div>
              <h2 className="heading-6 text-flax-smoke-500 font-bold uppercase">( Overview )</h2>
              <p className="heading-4 mt-3 leading-snug font-medium text-balance">{work.summary}</p>
            </div>
            {work.challenge && (
              <div>
                <h2 className="heading-6 text-flax-smoke-500 font-bold uppercase">( Challenge )</h2>
                <p className="heading-6 mt-3 leading-relaxed">{work.challenge}</p>
              </div>
            )}
            {work.solution && (
              <div>
                <h2 className="heading-6 text-flax-smoke-500 font-bold uppercase">( Solution )</h2>
                <p className="heading-6 mt-3 leading-relaxed">{work.solution}</p>
              </div>
            )}
            {work.highlights && work.highlights.length > 0 && (
              <div>
                <h2 className="heading-6 text-flax-smoke-500 font-bold uppercase">( Highlights )</h2>
                <ul className="mt-3 space-y-2">
                  {work.highlights.map((h) => (
                    <li key={h} className="heading-6 border-flax-smoke-300 border-b pb-2">
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        <NextLink
          href={`/work/${next.slug}`}
          className="group bg-flax-smoke-950 text-flax-smoke-100 mt-24 mb-10 block rounded-2xl p-8 md:p-14"
        >
          <p className="heading-6 text-flax-smoke-400 font-mono uppercase">Next project →</p>
          <p className="heading-1-alt font-title! mt-3 leading-none font-bold uppercase transition-transform duration-500 group-hover:translate-x-4">
            {next.name}
          </p>
        </NextLink>
      </main>
      <Footer />
    </div>
  );
}

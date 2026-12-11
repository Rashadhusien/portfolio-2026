import type { Metadata } from 'next';
import { RoadmapPage, roadmapMetadata, roadmapSlugs } from '@/components/pages/RoadmapPage';
import { PageTransition } from '@/components/common/PageTransition';

type Props = { params: Promise<{ roadmap: string }> };

export const generateStaticParams = roadmapSlugs;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return roadmapMetadata('en', (await params).roadmap);
}

export default async function Page({ params }: Props) {
  return (
    <PageTransition>
      <RoadmapPage locale="en" slug={(await params).roadmap} />
    </PageTransition>
  );
}

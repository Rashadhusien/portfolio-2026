import type { Metadata } from 'next';
import { WorkPage, workMetadata, workSlugs } from '@/components/pages/WorkPage';
import { PageTransition } from '@/components/common/PageTransition';

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = workSlugs;
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return workMetadata('ar', (await params).slug);
}

export default async function Page({ params }: Props) {
  return (
    <PageTransition>
      <WorkPage locale="ar" slug={(await params).slug} />
    </PageTransition>
  );
}

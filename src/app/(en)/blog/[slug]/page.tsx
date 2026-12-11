import type { Metadata } from 'next';
import { BlogPostPage, postMetadata, postSlugs } from '@/components/pages/BlogPostPage';
import { PageTransition } from '@/components/common/PageTransition';

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = postSlugs;
// New posts from the dashboard render on first visit; planned ones appear within the hour.
export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return await postMetadata('en', (await params).slug);
}

export default async function Page({ params }: Props) {
  return (
    <PageTransition>
      <BlogPostPage locale="en" slug={(await params).slug} />
    </PageTransition>
  );
}

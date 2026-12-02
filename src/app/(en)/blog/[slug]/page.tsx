import type { Metadata } from 'next';
import { BlogPostPage, postMetadata, postSlugs } from '@/components/pages/BlogPostPage';

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = postSlugs;
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return postMetadata('en', (await params).slug);
}

export default async function Page({ params }: Props) {
  return <BlogPostPage locale="en" slug={(await params).slug} />;
}

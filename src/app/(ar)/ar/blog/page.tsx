import { BlogIndexPage, blogIndexMetadata } from '@/components/pages/BlogIndexPage';

export const metadata = blogIndexMetadata('ar');

export default function Page() {
  return <BlogIndexPage locale="ar" />;
}

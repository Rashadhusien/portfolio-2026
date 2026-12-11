import { BlogIndexPage, blogIndexMetadata } from '@/components/pages/BlogIndexPage';
import { PageTransition } from '@/components/common/PageTransition';

export const metadata = blogIndexMetadata('ar');
export const revalidate = 3600;

export default function Page() {
  return (
    <PageTransition>
      <BlogIndexPage locale="ar" />
    </PageTransition>
  );
}

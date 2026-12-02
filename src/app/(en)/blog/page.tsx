import { BlogIndexPage, blogIndexMetadata } from '@/components/pages/BlogIndexPage';
import { PageTransition } from '@/components/common/PageTransition';

export const metadata = blogIndexMetadata('en');

export default function Page() {
  return (
    <PageTransition>
      <BlogIndexPage locale="en" />
    </PageTransition>
  );
}

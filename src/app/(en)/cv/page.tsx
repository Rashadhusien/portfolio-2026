import { CvPage, cvMetadata } from '@/components/pages/CvPage';
import { PageTransition } from '@/components/common/PageTransition';

export const metadata = cvMetadata('en');

export default function Page() {
  return (
    <PageTransition>
      <CvPage locale="en" />
    </PageTransition>
  );
}

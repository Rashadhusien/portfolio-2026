import { CvPage, cvMetadata } from '@/components/pages/CvPage';
import { PageTransition } from '@/components/common/PageTransition';

export const metadata = cvMetadata('ar');

export default function Page() {
  return (
    <PageTransition>
      <CvPage locale="ar" />
    </PageTransition>
  );
}

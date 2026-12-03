import { NowPage, nowMetadata } from '@/components/pages/NowPage';
import { PageTransition } from '@/components/common/PageTransition';

export const metadata = nowMetadata('en');

export default function Page() {
  return (
    <PageTransition>
      <NowPage locale="en" />
    </PageTransition>
  );
}

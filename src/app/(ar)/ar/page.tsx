import { HomePage } from '@/components/pages/HomePage';
import { PageTransition } from '@/components/common/PageTransition';

export default function Page() {
  return (
    <PageTransition>
      <HomePage locale="ar" />
    </PageTransition>
  );
}

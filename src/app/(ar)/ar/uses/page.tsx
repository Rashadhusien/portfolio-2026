import { UsesPage, usesMetadata } from '@/components/pages/UsesPage';
import { PageTransition } from '@/components/common/PageTransition';

export const metadata = usesMetadata('ar');

export default function Page() {
  return (
    <PageTransition>
      <UsesPage locale="ar" />
    </PageTransition>
  );
}

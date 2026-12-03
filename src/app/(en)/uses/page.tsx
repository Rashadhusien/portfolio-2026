import { UsesPage, usesMetadata } from '@/components/pages/UsesPage';
import { PageTransition } from '@/components/common/PageTransition';

export const metadata = usesMetadata('en');

export default function Page() {
  return (
    <PageTransition>
      <UsesPage locale="en" />
    </PageTransition>
  );
}

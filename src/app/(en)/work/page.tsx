import { AllWorksPage, allWorksMetadata } from '@/components/pages/AllWorksPage';
import { PageTransition } from '@/components/common/PageTransition';

export const metadata = allWorksMetadata('en');

export default function Page() {
  return (
    <PageTransition>
      <AllWorksPage locale="en" />
    </PageTransition>
  );
}

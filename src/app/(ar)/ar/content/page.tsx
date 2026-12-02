import { ContentPage, contentMetadata } from '@/components/pages/ContentPage';
import { PageTransition } from '@/components/common/PageTransition';

export const metadata = contentMetadata('ar');

export default function Page() {
  return (
    <PageTransition>
      <ContentPage locale="ar" />
    </PageTransition>
  );
}

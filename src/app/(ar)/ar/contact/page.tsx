import { ContactPage, contactMetadata } from '@/components/pages/ContactPage';
import { PageTransition } from '@/components/common/PageTransition';

export const metadata = contactMetadata('ar');

export default function Page() {
  return (
    <PageTransition>
      <ContactPage locale="ar" />
    </PageTransition>
  );
}

import { ContactPage, contactMetadata } from '@/components/pages/ContactPage';
import { PageTransition } from '@/components/common/PageTransition';

export const metadata = contactMetadata('en');

export default function Page() {
  return (
    <PageTransition>
      <ContactPage locale="en" />
    </PageTransition>
  );
}

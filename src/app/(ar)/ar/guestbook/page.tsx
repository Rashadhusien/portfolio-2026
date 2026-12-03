import { GuestbookPage, guestbookMetadata } from '@/components/pages/GuestbookPage';
import { PageTransition } from '@/components/common/PageTransition';

export const metadata = guestbookMetadata('ar');
// New cells refresh the page right away (see src/lib/actions/guestbook.ts); this is the fallback.
export const revalidate = 300;

export default function Page() {
  return (
    <PageTransition>
      <GuestbookPage locale="ar" />
    </PageTransition>
  );
}

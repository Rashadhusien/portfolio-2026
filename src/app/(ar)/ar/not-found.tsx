import { NotFoundPage, notFoundMetadata } from '@/components/pages/NotFoundPage';

export const metadata = notFoundMetadata('ar');

export default function NotFound() {
  return <NotFoundPage locale="ar" />;
}

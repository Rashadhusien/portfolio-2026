import { ContentPage, contentMetadata } from '@/components/pages/ContentPage';

export const metadata = contentMetadata('en');

export default function Page() {
  return <ContentPage locale="en" />;
}

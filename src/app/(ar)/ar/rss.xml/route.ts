import { rssFeed } from '@/lib/rss';

export const revalidate = 3600;

export function GET() {
  return rssFeed('ar');
}

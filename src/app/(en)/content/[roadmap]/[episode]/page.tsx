import type { Metadata } from 'next';
import { EpisodePage, episodeMetadata, episodeSlugs } from '@/components/pages/EpisodePage';
import { PageTransition } from '@/components/common/PageTransition';

type Props = { params: Promise<{ roadmap: string; episode: string }> };

export const generateStaticParams = episodeSlugs;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { roadmap, episode } = await params;
  return episodeMetadata('en', roadmap, episode);
}

export default async function Page({ params }: Props) {
  const { roadmap, episode } = await params;
  return (
    <PageTransition>
      <EpisodePage locale="en" roadmap={roadmap} episode={episode} />
    </PageTransition>
  );
}

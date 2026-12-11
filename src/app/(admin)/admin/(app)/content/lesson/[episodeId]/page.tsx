import { eq } from 'drizzle-orm';
import { notFound, redirect } from 'next/navigation';
import { getDb } from '@/db';
import { episodes } from '@/db/schema';
import { requireAdmin } from '@/lib/auth/dal';

/** The old lesson address: the lesson is now a tab of the episode page. */
export default async function LessonPage({ params }: { params: Promise<{ episodeId: string }> }) {
  await requireAdmin();
  const { episodeId } = await params;
  const [ep] = await getDb().select({ roadmapId: episodes.roadmapId }).from(episodes).where(eq(episodes.id, episodeId)).limit(1);
  if (!ep) notFound();
  redirect(`/admin/content/${ep.roadmapId}/${episodeId}?tab=lesson`);
}

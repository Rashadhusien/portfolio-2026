import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { NextResponse } from 'next/server';
import { assertAdmin } from '@/lib/auth/dal';
import { isRateLimited } from '@/lib/ratelimit';

/*
 * Gives the dashboard a short-lived token to upload one picture straight to Vercel Blob
 * (the file never passes through this function). Only a signed-in admin gets a token.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const admin = await assertAdmin();
        if (await isRateLimited('adminWrite', admin.userId)) throw new Error('Too many uploads. Wait a few minutes.');
        if (!/^(work|people|blog)\/[\w\-./]+$/.test(pathname)) throw new Error('Bad file name');
        return {
          allowedContentTypes: ['image/webp', 'image/avif', 'image/png', 'image/jpeg'],
          maximumSizeInBytes: 5 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
      // Saving the project stores the address; nothing to do here.
      onUploadCompleted: async () => {},
    });
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Upload refused' }, { status: 400 });
  }
}

'use client';

import { upload } from '@vercel/blob/client';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = 'image/webp,image/avif,image/png,image/jpeg';

/** Uploads one picture straight to Vercel Blob (token from /api/admin/upload) and returns its address. */
export async function uploadImage(folder: 'work' | 'people' | 'blog', name: string, file: File): Promise<string> {
  if (file.size > MAX_IMAGE_BYTES) throw new Error(`${file.name} is over 5 MB.`);
  const safe = `${folder}/${name || 'new'}/${file.name.replace(/[^\w.\-]+/g, '-')}`;
  const blob = await upload(safe, file, { access: 'public', handleUploadUrl: '/api/admin/upload' });
  return blob.url;
}

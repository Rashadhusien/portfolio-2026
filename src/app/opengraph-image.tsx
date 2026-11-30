import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { site } from '@/lib/data';

export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpengraphImage() {
  const photo = await readFile(join(process.cwd(), 'public/images/profile-og.jpg'));
  const photoSrc = `data:image/jpeg;base64,${photo.toString('base64')}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: '#0B0B0A',
          color: '#e8e8df',
          padding: 64,
          gap: 56,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1 }}>
          <div style={{ display: 'flex', fontSize: 28, color: '#9b9c7f', letterSpacing: 4 }}>
            {site.url.replace('https://www.', '').toUpperCase()}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', fontSize: 112, fontWeight: 800, lineHeight: 1, letterSpacing: -4 }}>
              {site.name.toUpperCase()}
            </div>
            <div style={{ display: 'flex', fontSize: 44, marginTop: 24, color: '#b6b79f' }}>
              {`${site.role} · Next.js · React · GSAP`}
            </div>
          </div>
          <div style={{ display: 'flex', fontSize: 28, color: '#838566' }}>
            {`Available for freelance work — based in ${site.country}`}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc}
          alt=""
          width={360}
          height={502}
          style={{ borderRadius: 16, objectFit: 'cover' }}
        />
      </div>
    ),
    size,
  );
}

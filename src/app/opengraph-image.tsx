import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { RH_CELLS, RH_CURSOR } from '@/components/design/RHMark';
import { site } from '@/lib/data';

export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Satori needs TTF/OTF; ask Google Fonts for a TTF of Fraunces at build time.
async function loadFraunces(): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(
      'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@144,600&display=swap',
      { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; og-image-builder)' } },
    ).then((r) => r.text());
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    return url ? await fetch(url).then((r) => r.arrayBuffer()) : null;
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const [photo, fraunces] = await Promise.all([
    readFile(join(process.cwd(), 'public/images/profile-og.jpg')),
    loadFraunces(),
  ]);
  const photoSrc = `data:image/jpeg;base64,${photo.toString('base64')}`;
  const display = fraunces ? 'Fraunces' : 'serif';
  const u = 1; // logo cell unit (82×82 mark)

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: '#F3EEE4',
          color: '#1B1A18',
          padding: 64,
          gap: 56,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ display: 'flex', position: 'relative', width: 82 * u, height: 82 * u }}>
              {[...RH_CELLS, RH_CURSOR].map(([c, r], i) => (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: c * 12 * u,
                    top: r * 12 * u,
                    width: 10 * u,
                    height: 10 * u,
                    borderRadius: u,
                    background: i === RH_CELLS.length ? '#DB3A2B' : '#1B1A18',
                  }}
                />
              ))}
            </div>
            <div style={{ display: 'flex', fontSize: 26, color: '#5C564D', letterSpacing: 3 }}>
              {site.url.replace('https://www.', '').toUpperCase()}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                display: 'flex',
                fontFamily: display,
                fontSize: 104,
                fontWeight: 600,
                lineHeight: 0.95,
                letterSpacing: -3,
              }}
            >
              {site.name}
            </div>
            <div style={{ display: 'flex', fontSize: 38, marginTop: 24, color: '#5C564D' }}>
              {`${site.role} · Next.js · React · TypeScript`}
            </div>
          </div>
          <div style={{ display: 'flex' }}>
            <div
              style={{
                display: 'flex',
                background: '#DB3A2B',
                color: '#FFFFFF',
                fontSize: 28,
                fontWeight: 600,
                padding: '14px 28px',
                borderRadius: 999,
              }}
            >
              {`Available for freelance work · ${site.country}`}
            </div>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc}
          alt=""
          width={360}
          height={502}
          style={{ borderRadius: 24, objectFit: 'cover' }}
        />
      </div>
    ),
    {
      ...size,
      fonts: fraunces ? [{ name: 'Fraunces', data: fraunces, weight: 600, style: 'normal' }] : [],
    },
  );
}

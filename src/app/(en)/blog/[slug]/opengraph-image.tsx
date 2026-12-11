import { ImageResponse } from 'next/og';
import { getPost, visiblePosts } from '@/lib/posts/live';
import { RH_CELLS, RH_CURSOR } from '@/components/design/RHMark';
import { site } from '@/lib/data';

export const alt = `${site.name} — blog post`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export const generateStaticParams = async () => (await visiblePosts()).map((p) => ({ slug: p.slug }));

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

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug);
  const fraunces = await loadFraunces();
  const title = post?.title.en ?? site.name;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#1B1A18',
          color: '#F3EEE4',
          padding: 72,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ display: 'flex', position: 'relative', width: 82, height: 82 }}>
            {[...RH_CELLS, RH_CURSOR].map(([c, r], i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: c * 12,
                  top: r * 12,
                  width: 10,
                  height: 10,
                  borderRadius: 1,
                  background: i === RH_CELLS.length ? '#DB3A2B' : '#F3EEE4',
                }}
              />
            ))}
          </div>
          <div style={{ display: 'flex', fontSize: 26, color: '#A8A196', letterSpacing: 3 }}>
            BUILD IN PUBLIC · {site.name.toUpperCase()}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            fontFamily: fraunces ? 'Fraunces' : 'serif',
            fontSize: title.length > 48 ? 72 : 88,
            fontWeight: 600,
            lineHeight: 1.02,
            letterSpacing: -2,
          }}
        >
          {title}
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          {(post?.tags ?? []).slice(0, 4).map((t) => (
            <div
              key={t}
              style={{
                display: 'flex',
                border: '2px solid #5C564D',
                borderRadius: 999,
                padding: '8px 20px',
                fontSize: 24,
                color: '#D8D1C4',
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: fraunces ? [{ name: 'Fraunces', data: fraunces, weight: 600, style: 'normal' }] : [],
    },
  );
}

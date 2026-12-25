import { ImageResponse } from 'next/og';
import { getBlogPostBySlug } from '../../../lib/blog/posts';

export const runtime = 'edge';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function BlogPostOgImage({ params }) {
  const post = getBlogPostBySlug(params?.slug || '');
  const title = post?.title || 'Indian Digital Wedding Invitation Guide';
  const category = post?.category || 'Wedding Guide';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #2D0B16 0%, #512D38 60%, #1F0510 100%)',
          padding: '64px',
          color: '#FAF7F2',
          border: '12px solid #C8A253',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span
            style={{
              fontSize: 22,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#E3D3AE',
              border: '1px solid rgba(200,162,83,0.6)',
              padding: '8px 20px',
              borderRadius: '999px',
            }}
          >
            {category}
          </span>
          <span style={{ fontSize: 24, color: '#C8A253', fontWeight: 700 }}>Aahvaaan</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '1020px' }}>
          <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.18, color: '#FFFFFF' }}>
            {title}
          </div>
          <div style={{ fontSize: 24, color: '#E3D3AE', lineHeight: 1.4 }}>
            Indian Wedding Planning &amp; Digital Invitation Guide · www.aahvaaan.com
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, color: '#E9D8CC' }}>
          <span>Aahvaaan by Vow &amp; Vision</span>
          <span>Digital Wedding Invitations</span>
        </div>
      </div>
    ),
    size
  );
}

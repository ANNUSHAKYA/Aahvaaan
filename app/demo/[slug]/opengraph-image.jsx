import { ImageResponse } from 'next/og';
import { TEMPLATES, TEMPLATE_ALIASES } from '@/lib/templates';

export const runtime = 'edge';
export const alt = 'Aahvaaan Live Template Demo';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }) {
  const rawSlug = params?.slug || 'mor-pankh';
  const canonical = TEMPLATE_ALIASES[rawSlug] || rawSlug;
  const theme = TEMPLATES[canonical] || TEMPLATES['mor-pankh'];

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.colors.textDark,
          backgroundImage: `radial-gradient(circle at 50% 45%, ${theme.colors.primary} 0%, ${theme.colors.textDark} 100%)`,
          border: `14px solid ${theme.colors.accent}`,
          padding: '44px',
          fontFamily: 'serif',
          color: '#FAF7F2',
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: '20px',
            letterSpacing: '0.26em',
            color: theme.colors.accent,
            marginBottom: '16px',
            textTransform: 'uppercase',
          }}
        >
          {theme.name} · LIVE INVITATION DEMO
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: '74px',
            fontWeight: 'bold',
            color: '#FFFFFF',
            lineHeight: 1.12,
            marginBottom: '16px',
          }}
        >
          Ananya &amp; Kabir
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: '26px',
            color: '#E3D3AE',
            marginBottom: '24px',
          }}
        >
          14 February 2027 · Rajmahal Gardens, Jaipur (sample)
        </div>
        <div
          style={{
            display: 'flex',
            padding: '10px 28px',
            borderRadius: '9999px',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            border: `1px solid ${theme.colors.accent}`,
            fontSize: '18px',
            color: '#FAF7F2',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
          }}
        >
          Interactive Demo by Aahvaaan
        </div>
      </div>
    ),
    { ...size }
  );
}

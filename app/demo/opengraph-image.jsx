import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Ananya & Kabir · Aahvaaan Live Wedding Invitation Demo';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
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
          backgroundColor: '#0E4D4F',
          backgroundImage: 'radial-gradient(circle at 50% 45%, #24655D 0%, #082D2E 100%)',
          border: '14px solid #C8A253',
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
            color: '#E3D3AE',
            marginBottom: '16px',
            textTransform: 'uppercase',
          }}
        >
          SHUBH VIVAAH · LIVE INVITATION DEMO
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
          14 December 2026 · Rajmahal Gardens, Jaipur (sample)
        </div>
        <div
          style={{
            display: 'flex',
            padding: '10px 28px',
            borderRadius: '9999px',
            backgroundColor: 'rgba(200, 162, 83, 0.22)',
            border: '1px solid #C8A253',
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

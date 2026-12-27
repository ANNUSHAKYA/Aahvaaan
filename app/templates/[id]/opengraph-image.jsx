import { ImageResponse } from 'next/og';
import { TEMPLATES, TEMPLATE_ALIASES } from '@/lib/templates';
import { commonPlanFeatures, getEffectivePlanConfig } from '@/lib/siteConfig';

export const runtime = 'edge';
export const alt = 'Aahvaaan Wedding Invitation Design';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }) {
  const rawSlug = params?.id || 'mor-pankh';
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
          backgroundImage: `radial-gradient(circle at 50% 42%, ${theme.colors.primary} 0%, ${theme.colors.textDark} 100%)`,
          border: `14px solid ${theme.colors.accent}`,
          padding: '48px',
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
            marginBottom: '18px',
            textTransform: 'uppercase',
          }}
        >
          AAHVAAAN · LUXURY INDIAN WEDDING INVITATION
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: '82px',
            fontWeight: 'bold',
            color: '#FFFFFF',
            lineHeight: 1.08,
            marginBottom: '18px',
          }}
        >
          {theme.name}
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: '26px',
            color: '#E3D3AE',
            marginBottom: '28px',
          }}
        >
          {`From INR ${getEffectivePlanConfig('starter', theme.id).priceInr} · ${commonPlanFeatures.reveal} · English & Hindi`}
        </div>
        <div
          style={{
            display: 'flex',
            padding: '12px 30px',
            borderRadius: '9999px',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            border: `1px solid ${theme.colors.accent}`,
            fontSize: '18px',
            color: '#FAF7F2',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
          }}
        >
          Start Free Draft · No Payment Needed to Try
        </div>
      </div>
    ),
    { ...size }
  );
}

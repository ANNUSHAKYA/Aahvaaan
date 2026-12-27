import DemoInvitationClient from '@/src/components/invitation/DemoInvitationClient';
import { buildDemoInvitation } from '@/lib/invitations/demo';

export const dynamic = 'force-static';

export function generateMetadata() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.aahvaaan.com';
  const title = 'Live Wedding Invitation Demo · Ananya & Kabir | Aahvaaan';
  const description =
    'Experience Ananya & Kabir’s interactive Indian wedding invite demo — named envelope greeting, music, ceremonies, maps, EN | हिं toggle & RSVP.';
  const ogImageUrl = `${siteUrl}/demo/opengraph-image`;

  return {
    title: { absolute: title },
    description,
    robots: { index: true, follow: true },
    alternates: { canonical: '/demo' },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/demo`,
      siteName: 'Aahvaaan',
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: 'Ananya & Kabir Live Wedding Invitation Demo',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default function DemoPage() {
  const invitation = buildDemoInvitation('mor-pankh');
  return <DemoInvitationClient invitation={invitation} />;
}

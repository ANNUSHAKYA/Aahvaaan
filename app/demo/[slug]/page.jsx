import { redirect, notFound } from 'next/navigation';
import DemoInvitationClient from '@/src/components/invitation/DemoInvitationClient';
import { buildDemoInvitation } from '@/lib/invitations/demo';
import { TEMPLATES, TEMPLATE_ALIASES } from '@/lib/templates';

export async function generateMetadata({ params }) {
  const slug = params?.slug || 'mor-pankh';
  const canonical = TEMPLATE_ALIASES[slug] || slug;
  const theme = TEMPLATES[canonical];
  if (!theme) {
    return {
      title: 'Demo Not Found',
      robots: { index: false, follow: false },
    };
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.aahvaaan.com';
  const title = `${theme.name} Live Demo · Ananya & Kabir | Aahvaaan`;
  const description = `Explore ${theme.name} live wedding invitation demo for Ananya & Kabir — envelope greeting, music, maps, calendar, EN/HI toggle, and demo RSVP.`;
  const ogImageUrl = `${siteUrl}/demo/${canonical}/opengraph-image`;

  return {
    title: { absolute: title },
    description,
    robots: { index: true, follow: true },
    alternates: { canonical: `/demo/${canonical}` },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/demo/${canonical}`,
      siteName: 'Aahvaaan by Vow & Vision',
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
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

export default function DemoTemplateSlugPage({ params }) {
  const rawSlug = params?.slug || '';
  if (rawSlug === 'shahi-rajwada') {
    redirect('/demo/rajwada-sandhya');
  }
  const canonical = TEMPLATE_ALIASES[rawSlug] || rawSlug;
  if (!TEMPLATES[canonical]) {
    notFound();
  }
  const invitation = buildDemoInvitation(canonical);
  return <DemoInvitationClient invitation={invitation} />;
}

import { notFound } from 'next/navigation';
import LiveInvitationClient from '@/src/components/invitation/LiveInvitationClient';
import DemoInvitationClient from '@/src/components/invitation/DemoInvitationClient';
import ArchivedInvitationNotice from '@/src/components/invitation/ArchivedInvitationNotice';
import { fetchPublicInvitation } from '@/lib/invitations/public';
import { buildDemoInvitation } from '@/lib/invitations/demo';

const OPEN_DEMO_SLUGS = new Set(['ananya-kabir', 'sample']);

export const revalidate = 60;

export async function generateStaticParams() {
  return [];
}

function formatCityAndDate(weddingDate, venueName, venueAddress) {
  let dateLabel = 'upcoming celebrations';
  if (weddingDate) {
    const d = new Date(weddingDate);
    if (!Number.isNaN(d.getTime())) {
      dateLabel = d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }
  }
  const citySource = venueAddress || venueName || '';
  const cityPart = citySource ? ` in ${citySource.split(',').slice(-1)[0].trim()}` : '';
  return { dateLabel, cityPart };
}

export async function generateMetadata({ params }) {
  const slug = params?.slug;
  const isDemoAlias = OPEN_DEMO_SLUGS.has(slug);
  const invitation = isDemoAlias
    ? buildDemoInvitation('mor-pankh', { openLink: true, slug })
    : await fetchPublicInvitation(slug);

  if (!invitation) {
    return {
      title: 'Invitation Not Found',
      robots: { index: false, follow: false },
    };
  }

  const coupleName = `${invitation.bride_name} & ${invitation.groom_name}`;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.aahvaaan.com';
  const { dateLabel, cityPart } = formatCityAndDate(
    invitation.wedding_date,
    invitation.venue_name,
    invitation.venue_address
  );

  const title = `${coupleName} are getting married`;
  const description = `You are cordially invited to celebrate the wedding of ${coupleName} on ${dateLabel}${cityPart}. Open your interactive invitation for ceremony timings, venue directions, and music.`;
  const ogImageUrl = `${siteUrl}/i/${slug}/opengraph-image`;

  return {
    title,
    description,
    robots: {
      index: false,
      follow: false,
    },
    alternates: {
      canonical: `/i/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/i/${slug}`,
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

export default async function OpenInviteSlugPage({ params }) {
  const slug = params?.slug;
  if (OPEN_DEMO_SLUGS.has(slug)) {
    return (
      <DemoInvitationClient
        invitation={buildDemoInvitation('mor-pankh', { openLink: true, slug })}
      />
    );
  }
  const invitation = await fetchPublicInvitation(slug);
  if (!invitation) {
    notFound();
  }
  if (invitation.status === 'archived') {
    return <ArchivedInvitationNotice />;
  }
  return <LiveInvitationClient invitation={invitation} />;
}

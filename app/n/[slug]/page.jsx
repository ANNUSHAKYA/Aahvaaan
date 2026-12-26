import { notFound } from 'next/navigation';
import LiveInvitationClient from '@/src/components/invitation/LiveInvitationClient';
import DemoInvitationClient from '@/src/components/invitation/DemoInvitationClient';
import ArchivedInvitationNotice from '@/src/components/invitation/ArchivedInvitationNotice';
import { fetchPublicGuestInvitation } from '@/lib/invitations/public';
import { buildDemoInvitation } from '@/lib/invitations/demo';

const NAMED_DEMO_SLUGS = new Set(['sharma-family', 'sharma-family-sample']);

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
  const isDemoAlias = NAMED_DEMO_SLUGS.has(slug);
  const invitation = isDemoAlias
    ? buildDemoInvitation('mor-pankh', { slug, guestName: 'Sharma Family' })
    : await fetchPublicGuestInvitation(slug);

  if (!invitation) {
    return {
      title: 'Invitation Not Found',
      robots: { index: false, follow: false },
    };
  }

  const coupleName = `${invitation.bride_name} & ${invitation.groom_name}`;
  const guestName = invitation.guest?.display_name || 'Guest';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.aahvaaan.com';
  const { dateLabel, cityPart } = formatCityAndDate(
    invitation.wedding_date,
    invitation.venue_name,
    invitation.venue_address
  );

  const title = `${coupleName} are getting married`;
  const description = `Dear ${guestName}, you are warmly invited to the wedding of ${coupleName} on ${dateLabel}${cityPart}. Open your personal envelope for ceremony details, venue maps, and wedding music.`;
  const ogImageUrl = `${siteUrl}/n/${slug}/opengraph-image`;

  return {
    title,
    description,
    robots: {
      index: false,
      follow: false,
    },
    alternates: {
      canonical: `/n/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/n/${slug}`,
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

export default async function NamedInviteSlugPage({ params }) {
  const slug = params?.slug;
  if (NAMED_DEMO_SLUGS.has(slug)) {
    return (
      <DemoInvitationClient
        invitation={buildDemoInvitation('mor-pankh', { slug, guestName: 'Sharma Family' })}
      />
    );
  }
  const invitation = await fetchPublicGuestInvitation(slug);
  if (!invitation) {
    notFound();
  }
  if (invitation.status === 'archived') {
    return <ArchivedInvitationNotice />;
  }
  return <LiveInvitationClient invitation={invitation} />;
}

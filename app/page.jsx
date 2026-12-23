import fs from 'node:fs';
import path from 'node:path';
import Home from '../src/views/Home';
import RootLayoutShell from './shell';

const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.aahvaaan.com';

export const metadata = {
  title: 'Aahvaaan by Vow & Vision – Luxury Digital Wedding Invitations',
  description:
    'Interactive Indian wedding invitations with a diya reveal, named guest links, maps and music, shared in one WhatsApp-ready link.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    url: siteOrigin,
    images: [
      {
        url: `${siteOrigin}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: 'Aahvaaan by Vow & Vision – Luxury Digital Wedding Invitations',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: [`${siteOrigin}/opengraph-image`],
  },
};

export default function HomePage() {
  const hasMp4 = fs.existsSync(path.join(process.cwd(), 'public', 'hero-demo.mp4'));
  const hasWebm = fs.existsSync(path.join(process.cwd(), 'public', 'hero-demo.webm'));

  return (
    <RootLayoutShell>
      <Home heroMedia={{ hasMp4, hasWebm }} />
    </RootLayoutShell>
  );
}

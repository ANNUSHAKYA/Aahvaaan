import fs from 'node:fs';
import path from 'node:path';
import Home from '../src/views/Home';
import RootLayoutShell from './shell';
import { getHomeSeoMeta } from '../lib/siteConfig';

const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.aahvaaan.com';
const homeMeta = getHomeSeoMeta();

export const metadata = {
  title: {
    absolute: homeMeta.title,
  },
  description: homeMeta.description,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: homeMeta.title,
    description: homeMeta.description,
    url: siteOrigin,
    images: [
      {
        url: `${siteOrigin}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: homeMeta.title,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: homeMeta.title,
    description: homeMeta.description,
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

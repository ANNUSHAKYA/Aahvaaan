import fs from 'node:fs';
import path from 'node:path';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import Home from '../src/views/Home';
import RootLayoutShell from './shell';
import { getHomeSeoMeta } from '../lib/siteConfig';

export const revalidate = 60;

async function getInactiveTemplateSlugs() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return [];
  try {
    const supabase = createSupabaseClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data } = await supabase.from('templates').select('slug, is_active');
    if (!Array.isArray(data)) return [];
    return data
      .filter((row) => row?.slug && row.is_active === false)
      .map((row) => String(row.slug));
  } catch {
    return [];
  }
}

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

export default async function HomePage() {
  const hasMp4 = fs.existsSync(path.join(process.cwd(), 'public', 'hero-demo.mp4'));
  const hasWebm = fs.existsSync(path.join(process.cwd(), 'public', 'hero-demo.webm'));
  const inactiveTemplateSlugs = await getInactiveTemplateSlugs();

  return (
    <RootLayoutShell>
      <Home heroMedia={{ hasMp4, hasWebm }} inactiveTemplateSlugs={inactiveTemplateSlugs} />
    </RootLayoutShell>
  );
}

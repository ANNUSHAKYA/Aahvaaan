import type { Metadata } from 'next';

export const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.aahvaaan.com').replace(/\/$/, '');
export const SITE_BRAND = 'Aahvaaan by Vow & Vision';

/** Last reviewed/updated date for static marketing & policy routes. */
export const STATIC_ROUTE_LASTMOD = '2026-12-25';

interface PublicPageMetaInput {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  ogAlt?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
}

/**
 * Builds consistent Next.js server metadata (title, canonical, Open Graph, Twitter)
 * so subpages never inherit the homepage metadata by omission.
 */
export function buildPublicPageMetadata({
  title,
  description,
  path,
  ogImage = '/opengraph-image',
  ogAlt,
  type = 'website',
  publishedTime,
  modifiedTime,
}: PublicPageMetaInput): Metadata {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const fullUrl = normalizedPath === '/' ? SITE_ORIGIN : `${SITE_ORIGIN}${normalizedPath}`;
  const imageUrl = ogImage.startsWith('http') ? ogImage : `${SITE_ORIGIN}${ogImage}`;
  const fullOgTitle = title.includes('Aahvaaan') ? title : `${title} | Aahvaaan`;

  return {
    title,
    description,
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: normalizedPath,
    },
    openGraph: {
      type,
      locale: 'en_IN',
      url: fullUrl,
      siteName: SITE_BRAND,
      title: fullOgTitle,
      description,
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
      ...(type === 'article' && modifiedTime ? { modifiedTime } : {}),
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: ogAlt || fullOgTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullOgTitle,
      description,
      images: [imageUrl],
    },
  };
}

/** Builds a Schema.org BreadcrumbList JSON-LD payload. */
export function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path === '/' ? SITE_ORIGIN : `${SITE_ORIGIN}${item.path}`,
    })),
  };
}

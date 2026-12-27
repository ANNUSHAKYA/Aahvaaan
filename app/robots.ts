import { MetadataRoute } from 'next';

const PUBLIC_DISALLOW = [
  '/dashboard',
  '/dashboard/',
  '/admin',
  '/admin/',
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/profile',
  '/host',
  '/buy',
  '/buy/',
  '/preview/',
  '/api/',
  '/auth/',
];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.aahvaaan.com').replace(/\/$/, '');

  return {
    rules: [
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: PUBLIC_DISALLOW,
      },
      {
        userAgent: 'Bingbot',
        allow: '/',
        disallow: PUBLIC_DISALLOW,
      },
      {
        userAgent: 'OAI-SearchBot',
        allow: '/',
        disallow: PUBLIC_DISALLOW,
      },
      {
        userAgent: 'PerplexityBot',
        allow: '/',
        disallow: PUBLIC_DISALLOW,
      },
      {
        userAgent: 'GPTBot',
        disallow: '/',
      },
      {
        userAgent: '*',
        allow: '/',
        disallow: PUBLIC_DISALLOW,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://aahvaaan.vercel.app';
  const routes = [
    '',
    '/templates',
    '/templates/mor-pankh',
    '/templates/rajwada-sandhya',
    '/templates/gulbahaar',
    '/demo',
    '/demo/mor-pankh',
    '/demo/rajwada-sandhya',
    '/demo/gulbahaar',
    '/how-it-works',
    '/pricing',
    '/contact',
    '/terms',
    '/privacy',
    '/refund',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' ? 'daily' : 'weekly',
    priority: route === '' ? 1.0 : route.startsWith('/templates') || route.startsWith('/demo') ? 0.9 : 0.7,
  }));
}

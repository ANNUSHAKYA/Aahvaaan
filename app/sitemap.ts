import { MetadataRoute } from 'next';
import { BLOG_POSTS } from '../lib/blog/posts';
import { STATIC_ROUTE_LASTMOD } from '../lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.aahvaaan.com').replace(/\/$/, '');
  const staticLastModified = new Date(STATIC_ROUTE_LASTMOD);

  const staticRoutes: Array<{
    route: string;
    changeFrequency: 'daily' | 'weekly' | 'monthly';
    priority: number;
  }> = [
    { route: '', changeFrequency: 'weekly', priority: 1.0 },
    { route: '/templates', changeFrequency: 'weekly', priority: 0.9 },
    { route: '/templates/mor-pankh', changeFrequency: 'weekly', priority: 0.9 },
    { route: '/templates/rajwada-sandhya', changeFrequency: 'weekly', priority: 0.9 },
    { route: '/templates/gulbahaar', changeFrequency: 'weekly', priority: 0.9 },
    { route: '/templates/lifafa', changeFrequency: 'weekly', priority: 0.9 },
    { route: '/demo', changeFrequency: 'weekly', priority: 0.8 },
    { route: '/demo/mor-pankh', changeFrequency: 'weekly', priority: 0.8 },
    { route: '/demo/rajwada-sandhya', changeFrequency: 'weekly', priority: 0.8 },
    { route: '/demo/gulbahaar', changeFrequency: 'weekly', priority: 0.8 },
    { route: '/demo/lifafa', changeFrequency: 'weekly', priority: 0.8 },
    { route: '/pricing', changeFrequency: 'weekly', priority: 0.8 },
    { route: '/how-it-works', changeFrequency: 'monthly', priority: 0.8 },
    { route: '/about', changeFrequency: 'monthly', priority: 0.7 },
    { route: '/faq', changeFrequency: 'monthly', priority: 0.8 },
    { route: '/blog', changeFrequency: 'weekly', priority: 0.8 },
    { route: '/contact', changeFrequency: 'monthly', priority: 0.7 },
    { route: '/terms', changeFrequency: 'monthly', priority: 0.4 },
    { route: '/privacy', changeFrequency: 'monthly', priority: 0.4 },
    { route: '/refund', changeFrequency: 'monthly', priority: 0.4 },
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((item) => ({
    url: `${baseUrl}${item.route}`,
    lastModified: staticLastModified,
    changeFrequency: item.changeFrequency,
    priority: item.priority,
  }));

  const blogEntries: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  return [...staticEntries, ...blogEntries];
}

import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import InvitationPreview from '../../../src/views/InvitationPreview';
import RootLayoutShell from '../../shell';
import templates from '../../../src/data/templates';
import siteConfig, { getMinPlanPrice, getTemplateSeoMeta } from '../../../lib/siteConfig';
import { buildBreadcrumbSchema } from '../../../lib/seo';

export async function generateMetadata({ params }) {
  const tmpl = templates.find(
    (t) => t.id === params.id || t.alias === params.id || t.aliases?.includes(params.id)
  );
  if (!tmpl) {
    return { title: 'Template Not Found', robots: { index: false, follow: false } };
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.aahvaaan.com';
  const { title, description } = getTemplateSeoMeta(tmpl);
  const ogImageUrl = `${siteUrl}/templates/${tmpl.id}/opengraph-image`;

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: `/templates/${tmpl.id}`,
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/templates/${tmpl.id}`,
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${tmpl.name} wedding invitation preview`,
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

export default function TemplatePreviewPage({ params }) {
  const tmpl = templates.find(
    (t) => t.id === params.id || t.alias === params.id || t.aliases?.includes(params.id)
  );
  if (!tmpl) {
    notFound();
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.aahvaaan.com';
  const { description } = getTemplateSeoMeta(tmpl);

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${tmpl.name} Digital Wedding Invitation`,
    image: `${siteUrl}/templates/${tmpl.id}/opengraph-image`,
    description,
    brand: {
      '@type': 'Brand',
      name: 'Aahvaaan by Vow & Vision',
    },
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'INR',
      lowPrice: String(getMinPlanPrice()),
      highPrice: String(siteConfig.plans.luxury.priceInr),
      offerCount: String(Object.keys(siteConfig.plans).length),
      availability: 'https://schema.org/InStock',
      url: `${siteUrl}/templates/${tmpl.id}`,
    },
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Templates', path: '/templates' },
    { name: tmpl.name, path: `/templates/${tmpl.id}` },
  ]);

  return (
    <RootLayoutShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Suspense fallback={null}>
        <InvitationPreview />
      </Suspense>
    </RootLayoutShell>
  );
}

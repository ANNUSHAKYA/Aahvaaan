import Pricing from '../../src/views/Pricing';
import RootLayoutShell from '../shell';
import siteConfig from '../../lib/siteConfig';
import { buildBreadcrumbSchema, buildPublicPageMetadata, SITE_ORIGIN } from '../../lib/seo';

const description = `Compare Aahvaaan digital wedding invitation plans starting from ${siteConfig.plans.starter.priceDisplay}. Start a free draft with diya reveal, named links, Hindi toggle, maps & RSVP dashboard.`;

export const metadata = buildPublicPageMetadata({
  title: 'Pricing & Packages',
  description,
  path: '/pricing',
});

export default function PricingPage() {
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Interactive Digital Wedding Invitations',
    serviceType: 'Digital Wedding Invitation Design & Publishing Platform',
    provider: {
      '@type': 'Organization',
      name: siteConfig.brandName,
      url: SITE_ORIGIN,
    },
    areaServed: {
      '@type': 'Country',
      name: 'India',
    },
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'INR',
      lowPrice: String(siteConfig.plans.starter.priceInr),
      highPrice: String(siteConfig.plans.luxury.priceInr),
      offerCount: String(Object.keys(siteConfig.plans).length),
      availability: 'https://schema.org/InStock',
      url: `${SITE_ORIGIN}/pricing`,
    },
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Pricing', path: '/pricing' },
  ]);

  return (
    <RootLayoutShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Pricing />
    </RootLayoutShell>
  );
}

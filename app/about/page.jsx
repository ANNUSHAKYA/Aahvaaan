import About from '../../src/views/About';
import RootLayoutShell from '../shell';
import siteConfig from '../../lib/siteConfig';
import { buildBreadcrumbSchema, buildPublicPageMetadata, SITE_ORIGIN } from '../../lib/seo';

export const metadata = buildPublicPageMetadata({
  title: 'About Us — Vow & Vision',
  description:
    'Meet Aahvaaan by Vow & Vision — luxury interactive digital wedding invitations crafted for Indian celebrations with bilingual Hindi & English support, music, maps, and RSVP tracking.',
  path: '/about',
});

export default function AboutPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
  ]);

  const aboutPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About Aahvaaan by Vow & Vision',
    url: `${SITE_ORIGIN}/about`,
    mainEntity: {
      '@type': 'Organization',
      name: siteConfig.brandName,
      url: SITE_ORIGIN,
      email: siteConfig.email,
      sameAs: [siteConfig.instagram],
    },
  };

  return (
    <RootLayoutShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageSchema) }}
      />
      <About />
    </RootLayoutShell>
  );
}

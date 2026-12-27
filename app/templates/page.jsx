import { Suspense } from 'react';
import Invitations from '../../src/views/Invitations';
import RootLayoutShell from '../shell';
import { commonPlanFeatures, plans } from '../../lib/siteConfig';
import { buildBreadcrumbSchema, buildPublicPageMetadata } from '../../lib/seo';

export const metadata = buildPublicPageMetadata({
  title: 'Wedding Invitation Designs & Themes',
  description: `Explore digital wedding invitation designs from ${plans.starter.priceDisplay}. Every plan includes all designs, ${commonPlanFeatures.reveal.toLowerCase()}, curated music, ${commonPlanFeatures.hindiToggle} toggle, maps & RSVP dashboard.`,
  path: '/templates',
});

export default function TemplatesPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Templates', path: '/templates' },
  ]);

  return (
    <RootLayoutShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Suspense fallback={null}>
        <Invitations />
      </Suspense>
    </RootLayoutShell>
  );
}

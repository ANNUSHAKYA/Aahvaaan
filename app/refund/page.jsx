import Refund from '../../src/views/Refund';
import RootLayoutShell from '../shell';
import { buildBreadcrumbSchema, buildPublicPageMetadata } from '../../lib/seo';

export const metadata = buildPublicPageMetadata({
  title: 'Refund & Cancellation Policy',
  description:
    'Refund, revision, and free-draft review terms for Aahvaaan digital wedding invitations.',
  path: '/refund',
});

export default function RefundPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Refund Policy', path: '/refund' },
  ]);

  return (
    <RootLayoutShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Refund />
    </RootLayoutShell>
  );
}

import Terms from '../../src/views/Terms';
import RootLayoutShell from '../shell';
import { buildBreadcrumbSchema, buildPublicPageMetadata } from '../../lib/seo';

export const metadata = buildPublicPageMetadata({
  title: 'Terms of Service',
  description:
    'Terms of service, platform rules, audio rights, and acceptable use guidelines for Aahvaaan digital wedding invitations.',
  path: '/terms',
});

export default function TermsPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Terms of Service', path: '/terms' },
  ]);

  return (
    <RootLayoutShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Terms />
    </RootLayoutShell>
  );
}

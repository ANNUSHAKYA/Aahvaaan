import HowItWorks from '../../src/views/HowItWorks';
import RootLayoutShell from '../shell';
import { buildBreadcrumbSchema, buildPublicPageMetadata } from '../../lib/seo';

export const metadata = buildPublicPageMetadata({
  title: 'How It Works — Create & Share Your Digital Wedding Invitation',
  description:
    'Pick an Indian wedding template, build a free draft with ceremonies, photos, music, and Hindi text, preview interactively, and share on WhatsApp.',
  path: '/how-it-works',
});

export default function HowItWorksPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'How It Works', path: '/how-it-works' },
  ]);

  return (
    <RootLayoutShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <HowItWorks />
    </RootLayoutShell>
  );
}

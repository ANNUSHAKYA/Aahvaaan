import Contact from '../../src/views/Contact';
import RootLayoutShell from '../shell';
import { buildBreadcrumbSchema, buildPublicPageMetadata } from '../../lib/seo';

export const metadata = buildPublicPageMetadata({
  title: 'Contact Us',
  description:
    'Get in touch with Aahvaaan by Vow & Vision. Reach out directly on WhatsApp or email for digital wedding invitation assistance.',
  path: '/contact',
});

export default function ContactPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Contact', path: '/contact' },
  ]);

  return (
    <RootLayoutShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Contact />
    </RootLayoutShell>
  );
}

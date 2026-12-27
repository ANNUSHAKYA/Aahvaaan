import Link from 'next/link';
import RootLayoutShell from '../shell';
import siteConfig, { commonPlanFeatures, plans } from '../../lib/siteConfig';
import { buildBreadcrumbSchema, buildPublicPageMetadata, SITE_ORIGIN } from '../../lib/seo';

export const metadata = buildPublicPageMetadata({
  title: 'Frequently Asked Questions — Digital Wedding Invitations',
  description:
    'Clear answers about creating Aahvaaan digital wedding invitations, WhatsApp sharing, multiple ceremonies, Hindi toggle, named family links, customisation, pricing, and support.',
  path: '/faq',
});

const DEDICATED_FAQS = [
  {
    q: 'What is Aahvaaan?',
    a: `Aahvaaan (operated by ${siteConfig.businessName}) is an Indian digital wedding invitation platform. It enables couples and families to design, preview, and share interactive web wedding invitations tailored for WhatsApp and mobile browsers.`,
  },
  {
    q: 'What is a digital wedding invitation?',
    a: 'A digital wedding invitation is an online invitation that couples share with guests via messaging apps, email, or a web link. Unlike static images or PDFs, it presents interactive ceremony schedules, Google Maps venue pins, background music, family introductions, photo galleries, calendar downloads, and RSVP forms directly in a phone browser.',
  },
  {
    q: 'How do I create a digital wedding invitation?',
    a: `Choose a theme on our Templates page, sign in to open a free draft in the guided editor, add your couple names, family notes, ceremony timings, photos, music, and guest names, and preview it interactively on desktop or mobile. You only pay when you are ready to publish under ${plans.starter.name} (${plans.starter.priceDisplay}), ${plans.signature.name} (${plans.signature.priceDisplay}), or ${plans.luxury.name} (${plans.luxury.priceDisplay}).`,
  },
  {
    q: 'Can I customise my wedding invitation?',
    a: `Yes. Every draft lets you edit bride and groom names, optional Hindi script (${commonPlanFeatures.hindiToggle}), family compliment blocks, couple love notes, multiple ceremony dates/timings/venues, Google Maps links, dress codes, colour palette presets (on template view), curated music (plus custom uploaded audio with rights confirmation on Signature and Luxury plans), and gallery photos.`,
  },
  {
    q: 'Can I share my digital wedding invitation on WhatsApp?',
    a: 'Yes. Every published invitation provides one open link ideal for family or friend WhatsApp groups, alongside unique named household links (1 to 25 included by plan, with optional add-on packs) featuring one-tap WhatsApp sharing with rich title and preview image cards.',
  },
  {
    q: 'Can I include multiple wedding functions?',
    a: 'Yes. You can add and organise multiple ceremonies—such as Haldi, Mehendi, Sangeet, Baraat, Vivaah, and Reception—each displaying its own date, IST timing, dress code, venue address, Google Maps link, and one-tap Add to Calendar (.ics) support, plus optional per-event attendance checkboxes inside the RSVP form.',
  },
  {
    q: 'Are digital wedding invitations suitable for Indian weddings?',
    a: `Yes. Aahvaaan themes are built specifically around Indian multi-day wedding etiquette, including auspicious Ganesh Vandana openings, diya or wooden gate reveals, groom and bride family introductions, bilingual English and Hindi switching (${commonPlanFeatures.hindiToggle}), and personalised household greetings.`,
  },
  {
    q: 'Can I choose a traditional Indian wedding design?',
    a: 'Yes. We offer authentic Indian wedding aesthetics including Mor Pankh (deep peacock teal, antique gold, diya palace reveal, and lotus/peacock motifs), Rajwada Sandhya (maroon-gold palace courtyard, jharokha frames, and lantern ceremony rail), and Gulbahaar (carved palace doors opening onto a sunset rose garden courtyard).',
  },
  {
    q: 'How do I select a wedding invitation template?',
    a: 'Visit the Templates gallery and filter by Royal, Floral, or Regional styles. Open any template page to inspect live colour palettes and try the complete interactive demo for that design in your mobile browser before starting your free draft.',
  },
  {
    q: 'What information should I include in my wedding invitation?',
    a: 'Include auspicious opening greetings, bride and groom names, parents’ and grandparents’ names, individual ceremony dates, IST timings, dress codes, exact venue addresses with Google Maps links, optional travel/accommodation tips, host contact details, and your RSVP preferences.',
  },
  {
    q: 'Can I preview a wedding invitation before purchasing?',
    a: 'Yes, in two ways: test interactive live demos immediately at /demo without signing up, and build and preview a full free draft with your own couple names, events, and photos inside the editor before making any payment to publish.',
  },
  {
    q: 'How do I contact Aahvaaan for support?',
    a: `For general questions before purchasing, message our team on WhatsApp or via our Contact page (typical WhatsApp reply ${siteConfig.support.replyTime}), or email ${siteConfig.email}. Plan-specific post-purchase support is within ${plans.starter.supportHours} hours on Starter, within ${plans.signature.supportHours} hours on Signature, and a 1-on-1 WhatsApp setup call on Luxury.`,
  },
];

export default function FaqPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: DEDICATED_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'FAQs', path: '/faq' },
  ]);

  return (
    <RootLayoutShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <main className="bg-ivory min-h-screen pt-28 pb-24 font-body">
        <div className="container-custom mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-charcoal/65 flex items-center gap-2">
            <Link href="/" className="hover:text-wine transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-wine font-semibold">Frequently Asked Questions</span>
          </nav>

          <header className="mb-10">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-wine/10 text-wine text-xs font-semibold tracking-wider uppercase mb-3">
              Help &amp; Direct Answers
            </span>
            <h1 className="font-heading text-3xl sm:text-5xl font-bold text-wine tracking-tight mb-4">
              Digital Wedding Invitation FAQs
            </h1>
            <p className="font-body text-[15px] sm:text-lg text-charcoal/80 leading-relaxed">
              Clear, accurate answers about creating, customising, previewing, and sharing interactive Indian wedding invitations with {siteConfig.brandName}.
            </p>
          </header>

          {/* All 12 Q&As visible directly in initial HTML */}
          <div className="space-y-5">
            {DEDICATED_FAQS.map((item, idx) => (
              <section
                key={idx}
                className="bg-white rounded-2xl border border-champagne/80 p-6 sm:p-7 shadow-xs"
              >
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine mb-2.5">
                  {item.q}
                </h2>
                <p className="font-body text-[15px] sm:text-base text-charcoal/85 leading-relaxed">
                  {item.a}
                </p>
              </section>
            ))}
          </div>

          <section className="mt-12 bg-[#3D0A17] text-white rounded-3xl p-8 sm:p-10 text-center space-y-4">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold">
              Still Have Questions or Want to See an Invite Live?
            </h2>
            <p className="font-body text-sm sm:text-base text-white/80 max-w-xl mx-auto">
              Open a live sample celebration on your phone, browse our planning guides, or reach our team directly.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/demo"
                className="px-6 py-3 rounded-full bg-gold text-[#1F0510] font-semibold text-xs sm:text-sm hover:bg-gold-light transition-colors"
              >
                Open Live Demo
              </Link>
              <Link
                href="/templates"
                className="px-6 py-3 rounded-full border border-white/30 text-white font-semibold text-xs sm:text-sm hover:bg-white/10 transition-colors"
              >
                Browse Templates
              </Link>
              <Link
                href="/blog"
                className="px-6 py-3 rounded-full border border-white/30 text-white font-semibold text-xs sm:text-sm hover:bg-white/10 transition-colors"
              >
                Read Wedding Guides
              </Link>
              <Link
                href="/contact"
                className="px-6 py-3 rounded-full border border-white/30 text-white font-semibold text-xs sm:text-sm hover:bg-white/10 transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </section>
        </div>
      </main>
    </RootLayoutShell>
  );
}

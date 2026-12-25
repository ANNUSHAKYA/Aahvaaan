import Link from 'next/link';
import Image from 'next/image';
import RootLayoutShell from '../shell';
import { BLOG_POSTS } from '../../lib/blog/posts';
import { plans } from '../../lib/siteConfig';
import { buildBreadcrumbSchema, buildPublicPageMetadata, SITE_ORIGIN } from '../../lib/seo';

export const metadata = buildPublicPageMetadata({
  title: 'Indian Wedding Invitation Guides & Etiquette Blog',
  description:
    'Practical guides for Indian couples on digital wedding invitations, bilingual English & Hindi wording, multi-function invites, WhatsApp sharing, checklists, and transparent costs.',
  path: '/blog',
});

export default function BlogIndexPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Wedding Guides', path: '/blog' },
  ]);

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Aahvaaan Wedding Invitation Guides',
    url: `${SITE_ORIGIN}/blog`,
    description:
      'Original planning guides, wording examples, etiquette tips, and template comparisons for Indian digital wedding invitations.',
    hasPart: BLOG_POSTS.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      url: `${SITE_ORIGIN}/blog/${post.slug}`,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
    })),
  };

  return (
    <RootLayoutShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      <main className="bg-ivory min-h-screen pt-28 pb-24 font-body">
        <div className="container-custom mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          {/* Header */}
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-charcoal/65 flex items-center gap-2">
            <Link href="/" className="hover:text-wine transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-wine font-semibold">Wedding Guides</span>
          </nav>

          <header className="max-w-3xl mb-12">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-wine/10 text-wine text-xs font-semibold tracking-wider uppercase mb-3">
              Aahvaaan Wedding Hub
            </span>
            <h1 className="font-heading text-3xl sm:text-5xl font-bold text-wine tracking-tight mb-4">
              Indian Digital Wedding Invitation Guides
            </h1>
            <p className="font-body text-[15px] sm:text-lg text-charcoal/80 leading-relaxed">
              Practical etiquette, wording examples in English and Hindi, multi-ceremony checklists, and honest comparisons crafted by Aahvaaan Editorial Desk for couples planning Indian celebrations.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs sm:text-sm font-semibold">
              <Link
                href="/templates"
                className="px-5 py-2.5 rounded-full bg-wine text-white hover:bg-gold transition-colors"
              >
                Explore Designs (From {plans.starter.priceDisplay})
              </Link>
              <Link
                href="/demo"
                className="px-5 py-2.5 rounded-full border border-wine text-wine bg-white hover:bg-wine hover:text-white transition-colors"
              >
                Try Live Interactive Demo
              </Link>
              <Link
                href="/faq"
                className="px-5 py-2.5 rounded-full border border-champagne text-charcoal bg-white hover:border-wine transition-colors"
              >
                Read Quick FAQs
              </Link>
            </div>
          </header>

          {/* Articles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {BLOG_POSTS.map((post, idx) => (
              <article
                key={post.slug}
                className="bg-white rounded-3xl border border-champagne/70 overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <Link href={`/blog/${post.slug}`} className="block relative aspect-[16/10] bg-[#082D2E] overflow-hidden">
                    <Image
                      src={post.heroImage}
                      alt={post.heroAlt}
                      width={640}
                      height={400}
                      sizes="(max-width: 768px) 92vw, (max-width: 1024px) 46vw, 380px"
                      priority={idx < 3}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-wine text-[11px] font-semibold border border-champagne/60">
                      {post.category}
                    </span>
                  </Link>

                  <div className="p-6 pb-4">
                    <div className="text-[11px] text-charcoal/60 mb-2 flex items-center gap-2">
                      <time dateTime={post.updatedAt}>Updated Dec 25, 2026</time>
                      <span>•</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h2 className="font-heading text-xl font-bold text-wine group-hover:text-gold transition-colors mb-2.5 leading-snug">
                      <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                    </h2>
                    <p className="font-body text-sm text-charcoal/75 line-clamp-3 leading-relaxed">
                      {post.quickAnswer}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-champagne/40">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-wine hover:text-gold transition-colors"
                  >
                    Read guide →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>
    </RootLayoutShell>
  );
}

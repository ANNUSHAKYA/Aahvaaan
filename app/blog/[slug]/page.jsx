import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import RootLayoutShell from '../../shell';
import { BLOG_POSTS, getBlogPostBySlug } from '../../../lib/blog/posts';
import templates from '../../../src/data/templates';
import { formatDateLong } from '../../../lib/dates';
import { plans } from '../../../lib/siteConfig';
import { buildBreadcrumbSchema, buildPublicPageMetadata, SITE_BRAND, SITE_ORIGIN } from '../../../lib/seo';

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }) {
  const post = getBlogPostBySlug(params.slug);
  if (!post) {
    return { title: 'Guide Not Found', robots: { index: false, follow: false } };
  }

  return buildPublicPageMetadata({
    title: post.metaTitle,
    description: post.metaDescription,
    path: `/blog/${post.slug}`,
    ogImage: `/blog/${post.slug}/opengraph-image`,
    ogAlt: post.title,
    type: 'article',
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
  });
}

export default function BlogArticlePage({ params }) {
  const post = getBlogPostBySlug(params.slug);
  if (!post) {
    notFound();
  }

  const matchedTemplates = templates.filter((t) => post.relatedTemplateIds.includes(t.id));
  const relatedPosts = BLOG_POSTS.filter((p) => post.relatedSlugs.includes(p.slug));

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Wedding Guides', path: '/blog' },
    { name: post.title, path: `/blog/${post.slug}` },
  ]);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.metaDescription,
    image: `${SITE_ORIGIN}${post.heroImage}`,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${SITE_ORIGIN}/blog/${post.slug}`,
    },
    author: {
      '@type': 'Organization',
      name: SITE_BRAND,
      url: SITE_ORIGIN,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_BRAND,
      url: SITE_ORIGIN,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_ORIGIN}/apple-touch-icon.png`,
      },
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <main className="bg-ivory min-h-screen pt-28 pb-24 font-body">
        <article className="container-custom mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-charcoal/65 flex flex-wrap items-center gap-2">
            <Link href="/" className="hover:text-wine transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-wine transition-colors">
              Wedding Guides
            </Link>
            <span>/</span>
            <span className="text-wine font-semibold line-clamp-1">{post.title}</span>
          </nav>

          {/* Article Header */}
          <header className="mb-8">
            <div className="flex flex-wrap items-center gap-3 text-xs text-charcoal/65 mb-3">
              <span className="px-3 py-1 rounded-full bg-wine/10 text-wine font-semibold uppercase tracking-wider">
                {post.category}
              </span>
              <span>•</span>
              <span>By Aahvaaan Editorial Desk</span>
              <span>•</span>
              <span>
                Last updated: <time dateTime={post.updatedAt}>{formatDateLong(post.updatedAt)}</time>
              </span>
              <span>•</span>
              <span>{post.readTime}</span>
            </div>

            <h1 className="font-heading text-3xl sm:text-5xl font-bold text-wine tracking-tight leading-tight mb-5">
              {post.title}
            </h1>

            {/* Direct Quick Answer Block for AEO */}
            <div className="rounded-2xl bg-white border border-gold/40 p-5 sm:p-6 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-widest text-gold block mb-1.5">
                Quick Answer
              </span>
              <p className="font-body text-[15px] sm:text-base text-charcoal/85 leading-relaxed">
                {post.quickAnswer}
              </p>
            </div>
          </header>

          {/* Featured Cover Artwork (LCP with explicit dimensions) */}
          <div className="rounded-3xl overflow-hidden border border-champagne/80 shadow-md mb-10 bg-[#082D2E]">
            <Image
              src={post.heroImage}
              alt={post.heroAlt}
              width={1200}
              height={750}
              sizes="(max-width: 896px) 94vw, 896px"
              priority
              className="w-full h-auto max-h-[480px] object-cover"
            />
          </div>

          {/* Body Sections */}
          <div className="bg-white rounded-3xl border border-champagne/70 p-6 sm:p-10 shadow-xs space-y-9">
            {post.sections.map((section, idx) => (
              <section key={idx} className="space-y-4">
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-wine leading-snug">
                  {section.heading}
                </h2>
                {section.paragraphs.map((para, pIdx) => (
                  <p key={pIdx} className="font-body text-[15px] sm:text-base text-charcoal/85 leading-relaxed">
                    {para}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-2.5 pl-5 list-disc marker:text-gold font-body text-[15px] sm:text-base text-charcoal/85 leading-relaxed">
                    {section.bullets.map((item, bIdx) => (
                      <li key={bIdx}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* Explore Recommended Templates */}
            <section className="pt-8 border-t border-champagne/70">
              <h2 className="font-heading text-2xl font-bold text-wine mb-2">
                Explore Interactive Aahvaaan Templates
              </h2>
              <p className="font-body text-sm text-charcoal/75 mb-5">
                Start a free draft with any theme below (plans start from {plans.starter.priceDisplay}, inclusive of GST). No upfront payment needed to preview.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {matchedTemplates.map((tmpl) => (
                  <div key={tmpl.id} className="rounded-2xl border border-champagne/80 bg-[#FAF7F2] p-4 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="font-heading text-lg font-bold text-wine">{tmpl.name}</h3>
                      <p className="font-body text-xs text-charcoal/75 mt-1">{tmpl.shortDescription}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2">
                      <Link
                        href={`/templates/${tmpl.id}`}
                        className="text-xs font-semibold text-wine underline underline-offset-2 hover:text-gold"
                      >
                        View template
                      </Link>
                      <span className="text-xs text-charcoal/40">·</span>
                      <Link
                        href={`/demo/${tmpl.id}`}
                        className="text-xs font-semibold text-[#0E4D4F] underline underline-offset-2 hover:text-wine"
                      >
                        Live demo
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Related Guides */}
          {relatedPosts.length > 0 && (
            <section className="mt-12">
              <h2 className="font-heading text-2xl font-bold text-wine mb-5">Related Wedding Guides</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {relatedPosts.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/blog/${rel.slug}`}
                    className="bg-white rounded-2xl border border-champagne/80 p-5 shadow-xs hover:border-wine transition-colors block"
                  >
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gold block mb-1.5">
                      {rel.category}
                    </span>
                    <h3 className="font-heading text-lg font-bold text-wine leading-snug mb-2">
                      {rel.title}
                    </h3>
                    <span className="text-xs font-semibold text-wine">Read guide →</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>
      </main>
    </RootLayoutShell>
  );
}

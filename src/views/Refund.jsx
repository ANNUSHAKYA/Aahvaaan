'use client';

import { Link } from '../lib/router-compat';
import SEO from '../components/SEO';
import siteConfig from '../../lib/siteConfig';

export default function Refund() {
  return (
    <div className="bg-ivory min-h-screen pt-28 pb-20 font-body">
      <SEO
        title="Refund & Cancellation Policy | Aahvaaan"
        description="Refund, free-draft preview, technical publishing protection, and duplicate charge policy for Aahvaaan digital wedding invitations."
        url="https://www.aahvaaan.com/refund"
      />
      <div className="container-custom mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-10">
          <span className="text-[11px] font-heading uppercase tracking-widest text-gold font-bold block mb-1">
            Fair &amp; Transparent
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-wine mb-4">
            Refund &amp; Cancellation Policy
          </h1>
          <p className="text-xs sm:text-sm text-charcoal/70 max-w-lg mx-auto">
            You pay only when publishing your live invitation. Here is how refunds and payment issues are handled.
          </p>
        </div>

        {/* Lawyer Review Notice (shown only until siteConfig.legal.reviewed is true) */}
        {!siteConfig.legal.reviewed && (
          <div className="mb-10 p-4 sm:p-5 rounded-2xl bg-amber-50/90 border border-amber-200/90 text-amber-950 text-xs flex items-start gap-3 shadow-xs">
            <span className="px-2.5 py-1 rounded-full bg-amber-200 text-amber-900 font-bold uppercase text-[10px] tracking-wide shrink-0">
              Notice
            </span>
            <div className="leading-relaxed">
              <strong className="block text-amber-900 mb-0.5">Draft, to be reviewed by a lawyer</strong>
              This refund policy sets forth our standards for pay-at-publish orders and refunds. It is currently a draft document to be reviewed and confirmed with our legal team.
            </div>
          </div>
        )}

        {/* Content Card */}
        <div className="bg-white rounded-3xl border border-champagne/80 p-6 sm:p-10 shadow-xs space-y-8 text-charcoal/80 text-xs sm:text-sm leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              1. Free Drafts &amp; Preview Before Payment
            </h2>
            <p>
              Creating an invitation draft, testing different designs, entering your wedding details, and previewing the full interactive invitation on {siteConfig.websiteName} are completely free. There is no upfront payment required—you only pay at the moment you choose to publish your invitation live.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              2. Payment Succeeded, Publishing Failed Due to Our Error
            </h2>
            <p>
              If your payment completes successfully but your invitation fails to publish because of a technical problem on our side, our team will promptly either complete the publish for you or issue a <strong className="text-wine">100% full refund</strong>.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              3. Duplicate or Accidental Double Payments
            </h2>
            <p>
              If you are charged more than once by mistake or experience an accidental double payment for the same order, the duplicate payment will be refunded in full upon verification.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              4. After Publishing and Sharing
            </h2>
            <p>
              After your invitation is published and shared with guests, orders are generally non-refundable because the digital invitation hosting service has been delivered.
            </p>
            <p>
              Live updates remain available within your selected plan ({siteConfig.plans.starter.liveUpdates} live update for {siteConfig.plans.starter.windowMonths} months on {siteConfig.plans.starter.name}, {siteConfig.plans.signature.liveUpdates} live updates for {siteConfig.plans.signature.windowMonths} months on {siteConfig.plans.signature.name}, and unlimited live updates for {siteConfig.plans.luxury.windowMonths} months on {siteConfig.plans.luxury.name}) so you can fix venue, timing, or event changes anytime without resending links.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              5. Processing Timeline
            </h2>
            <p>
              Approved refunds are returned to your original payment method (UPI, credit/debit card, or net banking) within <strong className="text-wine">5 to 7 business days</strong>, subject to your bank or card issuer&apos;s processing schedule.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              6. Contact Us for Refund Requests
            </h2>
            <p>
              For technical publish issues, duplicate payment checks, or refund assistance, email{' '}
              <a href={`mailto:${siteConfig.email}`} className="text-wine font-semibold underline">
                {siteConfig.email}
              </a>{' '}
              with your order ID and couple names.
            </p>
          </section>
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/templates"
            className="inline-flex items-center justify-center px-8 py-3 rounded-full bg-wine hover:bg-wine-light text-white text-xs font-semibold shadow-md transition-all"
          >
            Explore Templates
          </Link>
        </div>
      </div>
    </div>
  );
}

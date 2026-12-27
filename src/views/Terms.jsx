'use client';

import { Link } from '../lib/router-compat';
import siteConfig from '../../lib/siteConfig';

export default function Terms() {
  return (
    <div className="bg-ivory min-h-screen pt-28 pb-20 font-body">
      <div className="container-custom mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-10">
          <span className="text-[11px] font-heading uppercase tracking-widest text-gold font-bold block mb-1">
            Legal Information
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-wine mb-4">
            Terms of Service
          </h1>
          <p className="text-xs sm:text-sm text-charcoal/70 max-w-lg mx-auto">
            Please read these terms carefully before creating, paying for, or sharing an invitation through Aahvaaan.
          </p>
        </div>

        {/* Lawyer Review Notice (kept visible until siteConfig.legal.reviewed is true) */}
        {!siteConfig.legal.reviewed && (
          <div className="mb-10 p-4 sm:p-5 rounded-2xl bg-amber-50/90 border border-amber-200/90 text-amber-950 text-xs flex items-start gap-3 shadow-xs">
            <span className="px-2.5 py-1 rounded-full bg-amber-200 text-amber-900 font-bold uppercase text-[10px] tracking-wide shrink-0">
              Draft Notice
            </span>
            <div className="leading-relaxed">
              <strong className="block text-amber-900 mb-0.5">Draft, to be reviewed by a lawyer</strong>
              This document summarises the current operational rules for Aahvaaan digital wedding invitations and is awaiting formal legal review (including registered entity particulars, jurisdiction, and liability limits).
            </div>
          </div>
        )}

        {/* Content Card */}
        <div className="bg-white rounded-3xl border border-champagne/80 p-6 sm:p-10 shadow-xs space-y-8 text-charcoal/80 text-xs sm:text-sm leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              1. Acceptance &amp; Eligibility
            </h2>
            <p>
              By accessing or using {siteConfig.brandName} (“Aahvaaan”, “we”, “our”, or “the Service”), you agree to be bound by these Terms of Service. You confirm that you are at least 18 years old or using the Service with a parent or guardian&apos;s consent. If you do not agree to these terms, please do not use the platform.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              2. Description of the Service
            </h2>
            <p>
              Aahvaaan provides digital wedding invitation software that lets couples and families create, preview, publish, and share interactive web-based wedding invitations. Included tools cover ceremony itineraries, curated music, bilingual English and Hindi switching, Google Maps venue links, downloadable calendar (.ics) files, open sharing links, personalised household links, and an RSVP dashboard.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              3. User Accounts and Authentication
            </h2>
            <p>
              To save drafts, upload media, purchase a plan, or publish an invitation, you must sign in using Google OAuth or an email magic link sent to your verified email address. Guests opening your shared invitation links do not need to create an account. You are responsible for maintaining access to your sign-in email and for all activity conducted under your account.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              4. Content Ownership &amp; Acceptable Use
            </h2>
            <p>
              You retain ownership of the couple names, family details, ceremony schedules, photos, and notes you upload to your invitation. You grant Aahvaaan a limited, non-exclusive license to host, format, and serve that content to the recipients you share your links with.
            </p>
            <p>
              You agree not to upload unlawful, defamatory, misleading, malicious, or infringing material, or to misuse RSVP, upload, or payment endpoints.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              5. Custom Audio Rights &amp; Copyright Takedown{' '}
              {!siteConfig.legal.reviewed && (
                <span className="text-xs font-body font-normal text-amber-700">(Pending lawyer review)</span>
              )}
            </h2>
            <p>
              On Signature and Luxury plans, you may upload a custom audio file for background playback. Before uploading, you must confirm that you own the recording or hold all necessary permissions to use it within your private digital invitation. Aahvaaan logs your user ID, consent timestamp, and file identifier upon confirmation.
            </p>
            <p>
              If a rights holder believes audio hosted on Aahvaaan infringes their copyright, please send a takedown notice with the invitation URL and proof of rights to{' '}
              <a href={`mailto:${siteConfig.email}?subject=Audio%20Copyright%20Takedown`} className="text-wine font-semibold underline">
                {siteConfig.email}
              </a>
              . Validated infringing audio will be disabled or removed promptly.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              6. Plans, Pricing, Add-Ons &amp; Publishing
            </h2>
            <p>
              Creating and previewing an invitation draft is free. A one-time plan payment (via Razorpay, {siteConfig.gstNote.toLowerCase()}) is required to publish:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-charcoal/70">
              <li>
                <strong>{siteConfig.plans.starter.name} ({siteConfig.plans.starter.priceDisplay}):</strong> 1 open link, {siteConfig.plans.starter.namedLinks} named link, {siteConfig.plans.starter.liveUpdates} live update within a {siteConfig.plans.starter.windowMonths}-month edit window, curated music, and support replies within {siteConfig.plans.starter.supportHours} hours.
              </li>
              <li>
                <strong>{siteConfig.plans.signature.name} ({siteConfig.plans.signature.priceDisplay}):</strong> 1 open link, {siteConfig.plans.signature.namedLinks} named links, {siteConfig.plans.signature.liveUpdates} live updates within a {siteConfig.plans.signature.windowMonths}-month edit window, custom audio upload, and support replies within {siteConfig.plans.signature.supportHours} hours.
              </li>
              <li>
                <strong>{siteConfig.plans.luxury.name} ({siteConfig.plans.luxury.priceDisplay}):</strong> 1 open link, {siteConfig.plans.luxury.namedLinks} named links, unlimited live updates within a {siteConfig.plans.luxury.windowMonths}-month edit window, custom audio upload, custom palette and typography guidance, and a 1-on-1 WhatsApp setup call.
              </li>
            </ul>
            <p>
              Optional paid add-ons (additional named-link packs, extra live-update packs, or done-for-you setup concierge) are subject to the prices displayed at checkout. After your plan&apos;s edit window ends, live edits lock while your published invitation page remains viewable unless archived or deleted.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              7. Service Availability &amp; Changes
            </h2>
            <p>
              We aim to keep published invitations reliably accessible on mobile browsers and WhatsApp links. However, scheduled maintenance, third-party hosting/payment disruptions, or network outages may occasionally interrupt access. We may update or improve platform features over time.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              8. Limitation of Liability &amp; Governing Law{' '}
              {!siteConfig.legal.reviewed && (
                <span className="text-xs font-body font-normal text-amber-700">(Pending lawyer review)</span>
              )}
            </h2>
            <p>
              To the extent permitted by Indian law, {siteConfig.brandName}&apos;s maximum aggregate liability arising out of a paid order is limited to the amount paid for that specific order. Registered business entity address, consumer dispute procedure, and governing court jurisdiction are pending final confirmation with legal counsel.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              9. Contact Information
            </h2>
            <p>
              For legal inquiries, copyright takedowns, or account assistance, contact {siteConfig.brandName} at{' '}
              <a href={`mailto:${siteConfig.email}`} className="text-wine font-semibold underline">
                {siteConfig.email}
              </a>.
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

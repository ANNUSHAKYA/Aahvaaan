'use client';

import { Link } from '../lib/router-compat';
import siteConfig from '../../lib/siteConfig';

export default function Privacy() {
  return (
    <div className="bg-ivory min-h-screen pt-28 pb-20 font-body">
      <div className="container-custom mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-10">
          <span className="text-[11px] font-heading uppercase tracking-widest text-gold font-bold block mb-1">
            Data Protection
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-wine mb-4">
            Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-charcoal/70 max-w-lg mx-auto">
            Your wedding celebration is deeply personal. Here is how Aahvaaan handles couple, media, and guest data.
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
              This privacy policy reflects current platform practices for handling couple and guest data and is awaiting formal review under applicable Indian data protection rules (including Grievance Officer designation and fixed retention schedules).
            </div>
          </div>
        )}

        {/* Content Card */}
        <div className="bg-white rounded-3xl border border-champagne/80 p-6 sm:p-10 shadow-xs space-y-8 text-charcoal/80 text-xs sm:text-sm leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              1. Information We Collect
            </h2>
            <p>
              When you use {siteConfig.brandName}, we collect only the information needed to build, host, and manage your digital wedding invitation:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-charcoal/70">
              <li><strong>Account details:</strong> Email address (and basic profile name/avatar if you sign in via Google OAuth). If you submit a done-for-you setup request or WhatsApp enquiry, we also receive the phone number you enter.</li>
              <li><strong>Wedding content:</strong> Couple names (English and optional Hindi), ceremony dates and timings, venue addresses/Google Maps links, family notes, uploaded photos, and any custom audio track you upload (together with your audio rights consent record).</li>
              <li><strong>Guest list details:</strong> Household names and maximum party sizes you enter or import to create named invitation links.</li>
              <li><strong>RSVP submissions:</strong> Guest name, attendance selection, party size, optional meal preference, optional blessing note, and optional phone number if entered inside a template RSVP form.</li>
              <li><strong>Aggregated technical data:</strong> Invitation views record only device type (mobile or desktop) and timestamp; raw IP addresses are not stored in guest view logs. Temporary hashed identifiers are used solely to rate-limit RSVP and form abuse.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              2. How We Use Information &amp; Service Providers
            </h2>
            <p>
              We use collected information strictly to deliver and maintain your invitation and dashboard tools:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-charcoal/70">
              <li>Hosting your draft, live invitation pages (`/i/...`, `/n/...`), uploaded photos, and audio via Supabase.</li>
              <li>Sending sign-in magic links and optional RSVP notification emails to hosts via Resend (without including guest phone numbers in host notification emails).</li>
              <li>Processing one-time plan or add-on payments through Razorpay (we do not store full credit/debit card numbers or UPI credentials on our servers).</li>
              <li>Privacy-friendly traffic measurement (Vercel Web Analytics) and error diagnostics (Sentry with default PII collection disabled).</li>
            </ul>
            <p className="font-semibold text-wine">
              We never sell or rent your guest list, photos, or RSVP replies to advertisers or data brokers.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              3. Named Links, Search Indexing &amp; Browser Storage
            </h2>
            <p>
              Published invitation routes (`/i/...` and `/n/...`) and draft previews (`/preview/...`) carry `noindex` directives so private family celebrations are excluded from search engines. Named guest links use unguessable 24-character random slugs.
            </p>
            <p>
              Our site uses essential authentication session cookies plus browser `localStorage` for small convenience preferences (such as your `EN | हिं` language toggle, text size toggle, and recently viewed template).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              4. Data Deletion &amp; Control{' '}
              {!siteConfig.legal.reviewed && (
                <span className="text-xs font-body font-normal text-amber-700">(Retention period pending lawyer review)</span>
              )}
            </h2>
            <p>
              Invitation owners can view, export, or delete all RSVPs for an invitation, remove uploaded photos/custom audio, or archive an invitation directly from their dashboard so it is no longer publicly viewable. To request full deletion of an invitation, guest list, or account record, email{' '}
              <a href={`mailto:${siteConfig.email}`} className="text-wine font-semibold underline">
                {siteConfig.email}
              </a>.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-wine">
              5. Contact &amp; Privacy Requests
            </h2>
            <p>
              If you have privacy questions, correction requests, or data-deletion inquiries, write to {siteConfig.brandName} at{' '}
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

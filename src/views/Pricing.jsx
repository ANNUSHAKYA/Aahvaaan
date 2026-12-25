'use client';

import { useState } from 'react';
import { Link } from '../lib/router-compat';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, MessageCircle, Sparkles, Clock, ShieldCheck,
  Smartphone, RefreshCw, CheckCircle2, ChevronDown
} from 'lucide-react';
import packages from '../data/pricing';
import PricingCard from '../components/PricingCard';
import SectionHeading from '../components/SectionHeading';
import SEO from '../components/SEO';
import siteConfig, { buildPlanComparisonRows, buildHomeFaqs } from '../../lib/siteConfig';

const GOOD_TO_KNOW_ITEMS = [
  {
    icon: Clock,
    title: `${siteConfig.plans.starter.windowMonths}–${siteConfig.plans.signature.windowMonths} Months Edit Window`,
    desc: `Your live invitation link stays viewable forever, with ${siteConfig.plans.starter.windowMonths} months of edits on Starter and ${siteConfig.plans.signature.windowMonths} months on Signature and Luxury.`,
  },
  {
    icon: RefreshCw,
    title: 'Live Updates After Sharing',
    desc: 'Need to shift a ceremony time or venue link? Update once and every shared WhatsApp link reflects the latest details.',
  },
  {
    icon: CheckCircle2,
    title: 'Free Draft, Instant Preview',
    desc: 'Create a free draft, add your couple names and ceremonies, and preview the live invitation before paying.',
  },
  {
    icon: Smartphone,
    title: 'Zero App Downloads Needed',
    desc: 'Guests tap your link in WhatsApp and it opens immediately in any browser with sound, maps, Hindi toggle, and RSVPs.',
  },
  {
    icon: ShieldCheck,
    title: 'Clear GST-Inclusive Pricing',
    desc: `${siteConfig.gstNote} No payment needed to try — pay via Razorpay only when you are ready to publish.`,
  },
];

const PRICING_FAQS = buildHomeFaqs(siteConfig.email, siteConfig.features).slice(0, 6);

export default function Pricing() {
  const [openFaq, setOpenFaq] = useState(null);
  const comparisonRows = buildPlanComparisonRows(siteConfig.features);

  const toggleFaq = (idx) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };
  return (
    <div className="pt-20">
      <SEO
        title="Pricing & Packages | Aahvaaan"
        description={`Transparent wedding invitation packages starting from ${siteConfig.plans.starter.priceDisplay}. Start a free draft with diya reveal, named guest links, Hindi toggle, maps & RSVP dashboard.`}
        url="https://www.aahvaaan.com/pricing"
      />
      {/* Header */}
      <section className="section-padding bg-champagne/30">
        <div className="container-custom mx-auto">
          <SectionHeading
            as="h1"
            subtitle="Transparent Pricing"
            title="Choose Your Perfect Package"
            description="Every package includes an interactive, mobile-friendly digital wedding invitation crafted with authentic heritage motifs. Clear one-time prices with no hidden charges."
          />

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
            {packages.map((plan) => (
              <PricingCard key={plan.id} plan={plan} featured={plan.popular} />
            ))}
          </div>

          <div className="mt-8 text-center">
            <p className="font-body text-xs text-charcoal/70">
              {siteConfig.gstNote} No payment needed to try — <Link to="/templates" className="text-wine font-semibold underline">pick a design to start your free draft</Link>.
            </p>
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="section-padding bg-white">
        <div className="container-custom mx-auto max-w-4xl">
          <SectionHeading
            subtitle="Single Plan Matrix"
            title="Package Comparison"
            description="Compare every capability across our Starter, Signature, and Luxury packages."
          />

          <div className="overflow-x-auto bg-ivory rounded-xl p-6 border border-champagne/50 shadow-xs">
            <table className="w-full font-body text-xs sm:text-sm">
              <thead>
                <tr className="border-b-2 border-champagne">
                  <th className="text-left py-4 pr-4 font-heading text-lg sm:text-xl text-wine">Features &amp; Inclusions</th>
                  {packages.map((plan) => (
                    <th key={plan.id} className="text-center py-4 px-3 font-heading text-base sm:text-lg text-wine">
                      {plan.name}
                      <span className="block text-xs font-body font-normal text-gold mt-0.5">{plan.priceDisplay}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.feature} className="border-b border-champagne/40">
                    <td className="py-3.5 pr-4 text-charcoal font-medium">{row.feature}</td>
                    <td className="text-center py-3.5 px-3 text-charcoal/80">{row.starter}</td>
                    <td className="text-center py-3.5 px-3 bg-champagne/20 font-semibold text-wine">{row.signature}</td>
                    <td className="text-center py-3.5 px-3 text-charcoal/80">{row.luxury}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ─── GOOD TO KNOW TRUST SECTION ─── */}
      <section className="section-padding bg-[#FFFBF7] border-y border-champagne/40">
        <div className="container-custom mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <span className="text-[11px] uppercase tracking-[0.25em] font-semibold text-gold block mb-2">
              TRANSPARENT COMMITMENTS
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-wine tracking-tight mb-3">
              Good To Know Before You Begin
            </h2>
            <p className="font-body text-xs sm:text-sm text-charcoal/70 max-w-xl mx-auto">
              Everything you need to know about our turnaround, revision guarantees, and hassle-free guest experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 sm:grid-cols-2 gap-5 sm:gap-6">
            {GOOD_TO_KNOW_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="bg-white rounded-3xl p-6 border border-champagne/70 shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="w-12 h-12 rounded-2xl bg-champagne/30 text-wine flex items-center justify-center mb-4">
                    <Icon size={22} className="text-wine" />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-wine mb-1.5">
                    {item.title}
                  </h3>
                  <p className="font-body text-xs text-charcoal/75 leading-relaxed">
                    {item.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── 5-ITEM FAQ ACCORDION ─── */}
      <section className="section-padding bg-ivory">
        <div className="container-custom mx-auto max-w-3xl">
          <div className="text-center mb-10">
            <span className="text-[11px] uppercase tracking-[0.25em] font-semibold text-gold block mb-2">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-wine tracking-tight mb-2">
              Got Questions? We Have Answers.
            </h2>
            <p className="font-body text-xs sm:text-sm text-charcoal/70">
              Clear answers to the most common questions from our couples.
            </p>
          </div>

          <div className="space-y-3.5">
            {PRICING_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="bg-white rounded-2xl border border-champagne/80 overflow-hidden shadow-2xs transition-all"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full py-4 px-6 text-left flex items-center justify-between gap-4 font-body text-xs sm:text-sm font-semibold text-wine hover:text-gold transition-colors"
                  >
                    <span>{faq.q}</span>
                    <span
                      className={`w-6 h-6 rounded-full bg-champagne/30 text-wine flex items-center justify-center shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 bg-gold/20 text-gold-dark' : ''
                      }`}
                    >
                      <ChevronDown size={14} />
                    </span>
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-4 pt-1 font-body text-xs sm:text-sm text-charcoal/75 leading-relaxed border-t border-champagne/30">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Custom Requirements Banner */}
      <section className="section-padding bg-ivory">
        <div className="container-custom mx-auto text-center max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="heading-md mb-4">Have Custom Or Multi-Day Celebrations?</h2>
            <p className="text-body mb-8">
              Need a multilingual invitation (Hindi + English), custom background music, audio narration, or multiple PDF cards? We would love to tailor a bespoke package for your wedding.
            </p>
            <Link to="/contact" className="btn-primary">
              <MessageCircle size={16} className="mr-2" />
              Discuss Custom Requirements
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

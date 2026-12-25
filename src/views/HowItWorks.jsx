'use client';

import { motion } from 'framer-motion';
import { Link } from '../lib/router-compat';
import {
  Palette, Edit3, Eye, Share2, ArrowRight,
  MousePointer, FileText, Sparkles, MessageCircle
} from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import { FloralDivider } from '../components/Ornaments';
import siteConfig from '../../lib/siteConfig';

export default function HowItWorks() {
  const steps = [
    {
      icon: Palette,
      number: '01',
      title: 'Explore Designs & Live Demos',
      description:
        'Browse our curated Indian wedding invitation themes—Mor Pankh, Rajwada Sandhya, and Gulbahaar—and test interactive live demos before choosing your design.',
      tip: 'You can switch colour palettes right inside each template detail page.',
      color: 'bg-rose/10',
    },
    {
      icon: Edit3,
      number: '02',
      title: 'Start a Free Draft & Add Details',
      description:
        'Open the guided editor with no upfront payment. Enter couple names (with optional Hindi text), parent introductions, wedding events with Google Maps links, photos, and music.',
      tip: 'Changes autosave to your draft so you can refine wording and schedules at your own pace.',
      color: 'bg-champagne/50',
    },
    {
      icon: Eye,
      number: '03',
      title: 'Preview Live & Build Guest Links',
      description:
        'Review the mobile-ready interactive invitation side by side, toggle EN | हिं language display, and add named family guest links one by one or via CSV.',
      tip: 'Every plan includes 1 open link plus plan-specific named family envelopes.',
      color: 'bg-rose/10',
    },
    {
      icon: Share2,
      number: '04',
      title: 'Publish & Share on WhatsApp',
      description:
        `Choose Starter (${siteConfig.plans.starter.priceDisplay}), Signature (${siteConfig.plans.signature.priceDisplay}), or Luxury (${siteConfig.plans.luxury.priceDisplay}) at publish time, then share immediately on WhatsApp and track RSVPs in your dashboard.`,
      tip: 'Need a timing or venue fix later? Use live updates within your edit window without resending links.',
      color: 'bg-champagne/50',
    },
  ];

  const features = [
    { icon: MousePointer, title: 'Diya / Gate Reveal', desc: 'Interactive opening ritual paired with music that starts on guest interaction.' },
    { icon: FileText, title: 'Multi-Event Schedules', desc: 'Haldi, Mehendi, Sangeet, Vivaah, and Reception with maps and calendar files.' },
    { icon: Sparkles, title: 'Bilingual EN | हिं Toggle', desc: 'Optional Hindi couple names, shlokas, family notes, ceremonies, and venue names.' },
    { icon: MessageCircle, title: 'WhatsApp & RSVP Inbox', desc: 'Open + named family links shared on WhatsApp with real-time RSVP tracking.' },
  ];

  return (
    <div className="pt-20">
      {/* Header */}
      <section className="section-padding bg-champagne/30">
        <div className="container-custom mx-auto">
          <SectionHeading
            as="h1"
            subtitle="Simple 4-Step Flow"
            title="How It Works"
            description="Start with a free draft, preview the full interactive experience, and pay only when you are ready to publish your wedding link."
          />
        </div>
      </section>

      {/* Steps */}
      <section className="section-padding bg-ivory">
        <div className="container-custom mx-auto max-w-4xl">
          <div className="relative">
            <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-champagne hidden md:block" />

            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`relative flex flex-col md:flex-row items-start gap-6 mb-16 last:mb-0 ${
                  index % 2 === 1 ? 'md:flex-row-reverse' : ''
                }`}
              >
                <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 w-16 h-16 rounded-full bg-wine text-white items-center justify-center z-10">
                  <span className="font-heading text-lg font-bold">{step.number}</span>
                </div>

                <div className={`md:w-[calc(50%-3rem)] ${index % 2 === 0 ? 'md:pr-0' : 'md:pl-0'}`}>
                  <div className={`${step.color} rounded-lg p-6 md:p-8 border border-champagne/30`}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="md:hidden w-10 h-10 rounded-full bg-wine text-white flex items-center justify-center flex-shrink-0">
                        <span className="font-heading text-sm font-bold">{step.number}</span>
                      </div>
                      <step.icon size={24} className="text-wine" />
                    </div>
                    <h2 className="font-heading text-xl font-semibold text-wine mb-3">{step.title}</h2>
                    <p className="font-body text-sm text-charcoal/75 leading-relaxed mb-3">{step.description}</p>
                    <p className="font-body text-xs text-wine/80 font-medium">{step.tip}</p>
                  </div>
                </div>

                <div className="hidden md:block md:w-[calc(50%-3rem)]" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What Makes Our Invitations Special */}
      <section className="section-padding bg-white">
        <div className="container-custom mx-auto">
          <SectionHeading
            subtitle="The Experience"
            title="Included Across Every Plan"
            description="More than a static card — every guest gets an interactive, mobile-friendly celebration page."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center p-6"
              >
                <div className="w-14 h-14 rounded-full bg-champagne/50 flex items-center justify-center mx-auto mb-4">
                  <feature.icon size={24} className="text-wine" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-wine mb-2">{feature.title}</h3>
                <p className="font-body text-sm text-charcoal/75">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding bg-wine">
        <div className="container-custom mx-auto text-center">
          <FloralDivider className="text-gold/50 mx-auto mb-8" />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Start Your Free Draft?
            </h2>
            <p className="font-body text-base text-white/80 max-w-lg mx-auto mb-8">
              Explore live invitation demos or pick a design and preview your wedding details before paying.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/templates" className="btn-gold">
                Browse Designs
                <ArrowRight size={16} className="ml-2" />
              </Link>
              <Link
                to="/demo"
                className="inline-flex items-center justify-center px-8 py-3 border-2 border-white/30 text-white font-body font-medium text-sm tracking-wide rounded-md hover:bg-white/10 transition-all duration-300"
              >
                Open Live Demo
              </Link>
              <Link
                to="/faq"
                className="inline-flex items-center justify-center px-8 py-3 border-2 border-white/30 text-white font-body font-medium text-sm tracking-wide rounded-md hover:bg-white/10 transition-all duration-300"
              >
                Read FAQs
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

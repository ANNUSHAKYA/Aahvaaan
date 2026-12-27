'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { Link } from '../lib/router-compat';
import { Heart, Award, Users, Sparkles, ArrowRight, Globe, Calendar, MapPin, MessageCircle } from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import { FloralDivider } from '../components/Ornaments';
import siteConfig from '../../lib/siteConfig';

export default function About() {
  const values = [
    {
      icon: Heart,
      title: 'Rooted in Indian Tradition',
      description:
        'From Ganesh Vandana openings and diya reveals to Haldi, Mehendi, Sangeet, Vivaah, and Reception schedules, every design honours Indian wedding rituals.',
    },
    {
      icon: Award,
      title: 'Interactive Over Static',
      description:
        'Instead of flat PDFs or compressed videos, guests open a responsive mobile webpage with wedding music, family portraits, and venue maps.',
    },
    {
      icon: Users,
      title: 'Personalised for Every Household',
      description:
        'Create one open WhatsApp link for groups alongside named family invitations that greet individual households by name on the opening envelope.',
    },
    {
      icon: Sparkles,
      title: 'Preview Free Before You Publish',
      description:
        'Try any design in the self-serve editor, add your couple names and ceremonies, preview on mobile, and pay only when you are ready to publish.',
    },
  ];

  const capabilities = [
    {
      icon: Calendar,
      title: 'Multi-Function Schedules',
      desc: 'Present every ceremony with dates, timings, venues, dress codes, and one-tap calendar files.',
    },
    {
      icon: Globe,
      title: 'EN | हिं Language Toggle',
      desc: 'Guests switch between English and Hindi script across couple names, shlokas, and venue names.',
    },
    {
      icon: MapPin,
      title: 'Google Maps & Live Updates',
      desc: 'Direct venue navigation and live schedule updates inside your plan window without resending links.',
    },
    {
      icon: MessageCircle,
      title: 'Built-In RSVP Dashboard',
      desc: 'Collect per-event guest replies, party sizes, and family notes directly in your host dashboard.',
    },
  ];

  return (
    <div className="pt-20">
      {/* Hero */}
      <section className="section-padding bg-champagne/30">
        <div className="container-custom mx-auto">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="font-body text-xs tracking-[0.2em] uppercase font-medium text-gold mb-3 block">
                Our Story
              </span>
              <h1 className="heading-xl mb-6">
                About <span className="text-gold italic">Aahvaaan</span> by {siteConfig.businessName}
              </h1>
              <div className="gold-divider mb-6" />
              <p className="font-body text-lg text-charcoal/80 leading-relaxed">
                Aahvaaan creates luxury digital wedding invitations crafted for Indian weddings and modern multi-function celebrations.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="section-padding bg-white">
        <div className="container-custom mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center max-w-6xl mx-auto">
            {/* Verified Aahvaaan Artwork */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="relative">
                <div className="bg-[#082D2E] rounded-lg overflow-hidden aspect-[4/5] relative border border-gold/40">
                  <Image
                    src="/templates/mor-pankh/palace/cover.webp"
                    alt="Mor Pankh royal Indian digital wedding invitation artwork by Aahvaaan"
                    width={600}
                    height={750}
                    sizes="(max-width: 1024px) 92vw, 520px"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-4 -right-4 w-32 h-32 border-2 border-gold/30 rounded-lg -z-10" />
              </div>
            </motion.div>

            {/* Content */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <span className="font-body text-xs tracking-[0.2em] uppercase font-medium text-gold mb-3 block">
                Who We Are
              </span>
              <h2 className="heading-lg mb-6">
                Indian Wedding Craft,<br />Made Effortless to Share.
              </h2>
              <div className="space-y-4 font-body text-charcoal/80 leading-relaxed">
                <p>
                  <strong className="text-wine">Aahvaaan</strong> (meaning &ldquo;invitation&rdquo;), operated by{' '}
                  <strong className="text-wine">{siteConfig.businessName}</strong>, was built to help Indian couples and families share the warmth of a traditional wedding invite in a format designed for mobile browsers and WhatsApp.
                </p>
                <p>
                  Our collection spans heritage palace themes like{' '}
                  <Link href="/templates/mor-pankh" className="text-wine font-semibold underline underline-offset-2">
                    Mor Pankh
                  </Link>{' '}
                  and{' '}
                  <Link href="/templates/rajwada-sandhya" className="text-wine font-semibold underline underline-offset-2">
                    Rajwada Sandhya
                  </Link>{' '}
                  to botanical garden palace styles like{' '}
                  <Link href="/templates/gulbahaar" className="text-wine font-semibold underline underline-offset-2">
                    Gulbahaar
                  </Link>
                  . Each theme supports custom couple details, family introductions, photo galleries, music tracks, bilingual English and Hindi display, Google Maps navigation, and per-event guest RSVPs.
                </p>
                <p>
                  Couples can explore <Link href="/demo" className="text-wine font-semibold underline underline-offset-2">live interactive demos</Link>, customise a free draft with zero upfront payment, and publish once ready under clear Starter ({siteConfig.plans.starter.priceDisplay}), Signature ({siteConfig.plans.signature.priceDisplay}), or Luxury ({siteConfig.plans.luxury.priceDisplay}) plans.
                </p>
              </div>
              <FloralDivider className="text-gold mt-8" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-padding bg-ivory">
        <div className="container-custom mx-auto">
          <SectionHeading
            subtitle="Our Principles"
            title="What Makes Aahvaaan Different"
            description="Thoughtful design paired with practical tools built specifically for Indian wedding hosts and guests."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-lg p-6 card-shadow border border-champagne/30"
              >
                <div className="w-12 h-12 rounded-lg bg-champagne/50 flex items-center justify-center mb-4">
                  <value.icon size={22} className="text-wine" />
                </div>
                <h3 className="font-heading text-xl font-semibold text-wine mb-2">{value.title}</h3>
                <p className="font-body text-sm text-charcoal/75 leading-relaxed">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Genuine Platform Pillars (Zero fake stats) */}
      <section className="section-padding bg-wine text-white">
        <div className="container-custom mx-auto max-w-5xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {capabilities.map((item, i) => (
              <div key={i} className="text-center space-y-2.5">
                <div className="w-11 h-11 rounded-full bg-white/10 border border-gold/40 flex items-center justify-center mx-auto text-gold">
                  <item.icon size={20} />
                </div>
                <h3 className="font-heading text-lg font-bold text-gold-light">{item.title}</h3>
                <p className="font-body text-xs sm:text-sm text-white/80 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding bg-ivory">
        <div className="container-custom mx-auto text-center max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="heading-lg mb-4">Explore Templates &amp; Live Demos</h2>
            <p className="text-body mb-8">
              Try any Aahvaaan template in demo mode or start a free draft in minutes—no payment required until you publish.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/templates" className="btn-primary">
                Explore Templates
                <ArrowRight size={16} className="ml-2" />
              </Link>
              <Link to="/demo" className="btn-secondary">
                Open Live Demo
              </Link>
              <Link to="/contact" className="btn-secondary">
                Contact Support
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

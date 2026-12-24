'use client';

import { useState } from 'react';
import { Link, useSearchParams } from '../lib/router-compat';
import Image from 'next/image';
import { ArrowLeft, ChevronRight, Sparkles, Clock, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import templates, { TEMPLATE_STYLE_FILTERS } from '../data/templates';
import siteConfig from '../../lib/siteConfig';
import SEO from '../components/SEO';

export default function Invitations() {
  const [searchParams] = useSearchParams();
  const planParam = searchParams.get('plan');
  const activePlan = planParam && siteConfig.plans[planParam] ? siteConfig.plans[planParam] : null;
  const planSuffix = activePlan ? `?plan=${activePlan.id}` : '';

  const [activeFilter, setActiveFilter] = useState('All');
  const fromPrice = `From ${siteConfig.plans.starter.priceDisplay}`;

  const filteredTemplates =
    activeFilter === 'All'
      ? templates
      : templates.filter((t) =>
          Array.isArray(t.styleTags)
            ? t.styleTags.includes(activeFilter)
            : t.category?.toLowerCase().includes(activeFilter.toLowerCase())
        );

  return (
    <div className="pt-24 pb-24 min-h-screen bg-[#FAF7F2]">
      <SEO
        title="Wedding Invitation Designs & Themes | Aahvaaan"
        description={`Explore interactive Indian wedding invitation designs from ${siteConfig.plans.starter.priceDisplay} with diya reveal, named guest links, EN / हिं toggle, maps & RSVP.`}
        url="https://www.aahvaaan.com/templates"
      />
      <div className="container-custom mx-auto px-4 sm:px-8 max-w-6xl">
        {/* Back Link */}
        <div className="mb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-body font-medium text-gray-500 hover:text-gray-900 transition-colors group"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to home</span>
          </Link>
        </div>

        {/* Page Heading & Category Filters */}
        {activePlan && (
          <div className="mb-5 rounded-2xl border border-gold/50 bg-white px-4 py-3 text-xs sm:text-sm text-wine flex items-center justify-between gap-3">
            <span>
              Selected plan: <strong>{activePlan.name} ({activePlan.priceDisplay})</strong> — choose your design below to continue.
            </span>
          </div>
        )}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight mb-1.5">
              Invitation Templates
            </h1>
            <p className="font-body text-sm text-charcoal/75">
              Every invitation opens smoothly in WhatsApp with personal family envelopes and EN / हिं switch.
            </p>
          </div>

          {/* Filter Pills (Royal, Floral, Minimal, Regional) */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter templates by style">
            {TEMPLATE_STYLE_FILTERS.map((tag) => {
              const active = activeFilter === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveFilter(tag)}
                  aria-pressed={active}
                  className={`min-h-9 rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-wine text-white shadow-sm'
                      : 'border border-champagne bg-white text-charcoal/80 hover:border-wine/50 hover:text-wine'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Template Catalog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {filteredTemplates.map((template, index) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="bg-white rounded-3xl border border-champagne/70 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <Link to={`/templates/${template.id}${planSuffix}`} className="block relative aspect-[16/10] bg-[#082D2E] overflow-hidden">
                  <Image
                    src={template.image || '/templates/mor-pankh/palace/cover-landscape.webp'}
                    alt={`${template.name} digital wedding invitation`}
                    width={600}
                    height={375}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3.5 left-3.5 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full shadow-xs border border-champagne/60">
                    <span className="font-heading text-xs font-semibold text-wine tracking-wide">
                      {template.collection}
                    </span>
                  </div>
                  <div className="absolute top-3.5 right-3.5 bg-wine text-white px-3 py-1 rounded-full shadow-xs text-xs font-semibold">
                    {fromPrice}
                  </div>
                </Link>

                <div className="p-6 pb-4">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <Link to={`/templates/${template.id}${planSuffix}`} className="font-heading text-xl font-bold text-gray-900 group-hover:text-wine transition-colors">
                      {template.name}
                    </Link>
                    <span className="text-[11px] font-semibold text-gold uppercase tracking-wider">
                      {template.number}
                    </span>
                  </div>
                  <p className="font-body text-xs sm:text-sm text-charcoal/75 line-clamp-2 leading-relaxed mb-4">
                    {template.shortDescription}
                  </p>

                  {/* Palette Dots */}
                  <div className="flex items-center gap-2">
                    {(template.colors || []).map((c, idx) => (
                      <span
                        key={idx}
                        className="h-5 w-5 rounded-full border border-champagne shadow-2xs"
                        style={{ backgroundColor: c.hex }}
                        title={`${c.name} (${c.hex})`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions: Open live demo + View Template */}
              <div className="px-6 pb-6 pt-3 border-t border-champagne/40 flex items-center justify-between gap-2.5">
                <Link
                  to={`/demo/${template.id}`}
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-[#0E4D4F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#093839] transition"
                >
                  <Play size={12} className="fill-current" />
                  <span>Open live demo</span>
                </Link>

                <Link
                  to={`/templates/${template.id}${planSuffix}`}
                  className="inline-flex min-h-10 items-center gap-1 text-xs font-semibold text-wine hover:text-[#0E4D4F] transition-colors px-2"
                >
                  <span>View Template</span>
                  <ChevronRight size={15} />
                </Link>
              </div>
            </motion.div>
          ))}

          {/* Empty state / Coming soon cards for Floral & Minimal */}
          {(activeFilter === 'All' || activeFilter === 'Floral' || activeFilter === 'Minimal') && (
            <div className="bg-white/65 rounded-3xl border border-dashed border-champagne p-6 flex flex-col justify-between items-center text-center min-h-[340px]">
              <div className="my-auto space-y-3">
                <div className="w-14 h-14 rounded-full bg-ivory border border-gold/40 flex items-center justify-center mx-auto text-gold shadow-xs">
                  <Sparkles size={22} />
                </div>
                <h3 className="font-heading text-xl font-bold text-charcoal/80">
                  {activeFilter === 'Minimal' ? 'Minimal Ivory Edition' : 'Gulab Bagh (Floral)'}
                </h3>
                <p className="font-body text-xs text-charcoal/65 max-w-xs mx-auto">
                  {activeFilter === 'Minimal'
                    ? 'Clean editorial serif layout with subtle gold hairlines for intimate ceremonies.'
                    : 'Soft blush floras, botanical borders, and daytime garden ceremony aesthetics.'}
                </p>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/15 border border-gold/40 text-wine text-[11px] font-semibold uppercase tracking-wider">
                  <Clock size={12} className="text-gold" />
                  <span>Coming soon</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

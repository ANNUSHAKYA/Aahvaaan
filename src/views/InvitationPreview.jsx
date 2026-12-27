'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useParams, useSearchParams, Link } from '../lib/router-compat';
import {
  ArrowLeft, Smartphone, Monitor,
  Edit3, Eye, Check, Play, Sparkles
} from 'lucide-react';
import supabase, { isSupabaseConfigured } from '../lib/supabase';
import { getTemplateById } from '../data/templates';
import TemplateRenderer from '../components/invitation/TemplateRenderer';
import siteConfig, { commonPlanFeatures, getMinPlanPriceDisplay, getPlanConfig } from '../../lib/siteConfig';
import { TEMPLATES } from '@/lib/templates';
import { rememberSelectedTemplate, trackEvent } from '@/lib/analytics/track';
import { useAuth } from '../context/AuthContext';

const PREVIEW_WATERMARK_SVG = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='150' viewBox='0 0 220 150'><text x='110' y='82' text-anchor='middle' transform='rotate(-18 110 75)' fill='#512D38' fill-opacity='0.045' font-family='Georgia,serif' font-size='26' font-weight='700' letter-spacing='4'>AAHVAAAN</text></svg>`
)}")`;

export default function InvitationPreview() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const liveStageRef = useRef(null);
  const previewRef = useRef(null);

  const template = getTemplateById(id);
  const initialPlanParam = searchParams.get('plan');
  const [selectedPlan, setSelectedPlan] = useState(
    siteConfig.plans[initialPlanParam] ? initialPlanParam : 'signature'
  );

  const draftTarget = `/dashboard?create=1&template=${template.id}&plan=${selectedPlan}`;
  const startDraftHref = user ? draftTarget : `/login?next=${encodeURIComponent(draftTarget)}`;
  const activePlanConfig = getPlanConfig(selectedPlan);

  useEffect(() => {
    rememberSelectedTemplate(template.id);
    trackEvent('template_viewed', { template: template.id });
  }, [template.id]);

  useEffect(() => {
    const qp = searchParams.get('plan');
    if (qp && siteConfig.plans[qp]) {
      setSelectedPlan(qp);
    }
  }, [searchParams]);
  const canonicalTheme = TEMPLATES[template.id] || TEMPLATES['mor-pankh'];
  const colorVariants = canonicalTheme.colorVariants || template.colorVariants || [];
  const [selectedVariantId, setSelectedVariantId] = useState(
    () => colorVariants[0]?.id || 'default'
  );
  const activeVariant =
    colorVariants.find((v) => v.id === selectedVariantId) || colorVariants[0] || canonicalTheme.colors;

  const themedPreviewTemplate = {
    ...canonicalTheme,
    id: template.id,
    colors: {
      primary: activeVariant.primary,
      accent: activeVariant.accent,
      parchment: activeVariant.parchment,
      textDark: activeVariant.textDark,
    },
  };

  const templateDisplayName = template.name;

  const [previewDevice, setPreviewDevice] = useState('desktop'); // 'desktop' | 'mobile'
  const [guestName, setGuestName] = useState('Sharma Family');
  const [dynamicContent, setDynamicContent] = useState(() => ({
    ...(template.defaultData || template.sampleData || {}),
    brideName: template.defaultData?.bride || template.defaultData?.brideName || 'Ananya',
    groomName: template.defaultData?.groom || template.defaultData?.groomName || 'Kabir',
    paletteOverride: activeVariant,
  }));

  const scrollToLiveSection = (anchorId = 'live-invite-stage') => {
    // The Mor Pankh preview runs in its own frame and scrolls itself.
    window.dispatchEvent(new CustomEvent('mor-pankh:goto', { detail: anchorId }));
    const el = document.getElementById(anchorId) || previewRef.current || liveStageRef.current;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Fetch Supabase default_content for this template if configured
  useEffect(() => {
    let isMounted = true;
    async function loadTemplateContent() {
      if (!isSupabaseConfigured) return;
      try {
        const { data } = await supabase
          .from('templates')
          .select('default_content')
          .eq('slug', template.id)
          .maybeSingle();

        if (isMounted && data?.default_content) {
          setDynamicContent((prev) => ({
            ...prev,
            ...data.default_content,
          }));
        }
      } catch (err) {
        // Fallback silently to template.sampleData
      }
    }

    loadTemplateContent();
    return () => {
      isMounted = false;
    };
  }, [template.id]);

  return (
    <div className="pt-16 min-h-screen bg-[#FAF8F5]">
      {/* Top Floating Preview Action Bar (Matches Reference Exactly) */}
      <div className="bg-white/95 backdrop-blur-md border-b border-gray-100 sticky top-0 z-40 shadow-xs">
        <div className="container-custom mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          {/* Left: Back Button & "This is what your guests will see" indicator */}
          <div className="flex items-center gap-3">
            <Link
              to="/templates"
              className="px-3.5 py-1.5 rounded-full border border-gray-200 text-xs font-semibold text-gray-700 bg-white hover:bg-gray-50 flex items-center gap-1.5 shadow-2xs transition-all"
            >
              <ArrowLeft size={13} />
              <span>Back</span>
            </Link>

            <span className="text-xs font-semibold text-[#512D38] flex items-center gap-1.5">
              <Eye size={14} className="text-[#B69A70]" />
              <span>This is what your guests will see</span>
            </span>
          </div>

          {/* Right: Start Free Draft CTA */}
          <div className="flex items-center gap-3">
            <Link
              to={startDraftHref}
              onClick={() => trackEvent('plan_clicked', { plan: selectedPlan, template: template.id })}
              className="px-4 py-1.5 rounded-full border border-[#B69A70]/40 text-[#512D38] bg-white hover:bg-[#FAF7F2] text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-all"
            >
              <Edit3 size={13} className="text-[#B69A70]" />
              <span>Start free draft</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ─── Balcony-style Dedicated Template Overview Showcase ─── */}
      <section className="relative z-20 border-b border-champagne/70 bg-gradient-to-b from-[#FAF7F2] via-[#FAF7F2] to-white px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: Interactive Colourway Showcase Card + Instant Palette Switcher */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div
                className="relative w-full max-w-[350px] h-[590px] overflow-hidden rounded-[40px] border-[6px] shadow-2xl flex flex-col transition-colors duration-300"
                style={{
                  borderColor: activeVariant.accent,
                  backgroundColor: activeVariant.textDark,
                }}
              >
                <div
                  className="flex items-center justify-between px-5 py-2.5 text-[11px] font-semibold tracking-wider text-white/95 border-b border-white/10"
                  style={{ backgroundColor: activeVariant.primary }}
                >
                  <span>{templateDisplayName}</span>
                  <span>{activeVariant.name}</span>
                </div>
                <div className="relative flex-1 overflow-hidden">
                  <Image
                    src={template.portraitCover || template.image}
                    alt={`${templateDisplayName} wedding invitation cover`}
                    fill
                    priority
                    sizes="350px"
                    className="object-cover object-top"
                  />
                  <div
                    className="absolute inset-0 transition-colors duration-300"
                    style={{
                      background: `linear-gradient(180deg, ${activeVariant.primary}38 0%, transparent 40%, ${activeVariant.textDark}E8 100%)`,
                    }}
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-center space-y-2.5">
                    <span
                      className="inline-block rounded-full border px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em]"
                      style={{
                        borderColor: `${activeVariant.accent}99`,
                        color: activeVariant.parchment,
                        backgroundColor: `${activeVariant.primary}CC`,
                      }}
                    >
                      {activeVariant.name}
                    </span>
                    <p
                      className="font-heading text-2xl font-bold tracking-wide"
                      style={{ color: activeVariant.parchment }}
                    >
                      {dynamicContent.brideName || 'Ananya'} &amp; {dynamicContent.groomName || 'Kabir'}
                    </p>
                    <p className="text-xs text-white/80">
                      {dynamicContent.venue || 'Rajmahal Gardens, Jaipur (sample)'}
                    </p>
                    <button
                      type="button"
                      onClick={() => scrollToLiveSection('live-invite-stage')}
                      className="mt-1 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold shadow-md transition hover:brightness-110 cursor-pointer"
                      style={{
                        backgroundColor: activeVariant.accent,
                        color: activeVariant.textDark,
                      }}
                    >
                      <Play size={12} className="fill-current" />
                      <span>Explore Interactive Preview</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Palette Switcher (3–5 colourways from template tokens) */}
              {colorVariants.length > 0 && (
                <div className="mt-4 w-full max-w-[380px] rounded-2xl border border-champagne/70 bg-white px-4 py-3 shadow-2xs">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-wine">
                      Switch Colourway
                    </span>
                    <span className="text-xs text-charcoal/70">{activeVariant.name}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {colorVariants.map((variant) => {
                      const isSel = variant.id === activeVariant.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => setSelectedVariantId(variant.id)}
                          aria-label={`Select colourway ${variant.name}`}
                          aria-pressed={isSel}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                            isSel
                              ? 'border-wine bg-wine/5 ring-1 ring-wine text-wine'
                              : 'border-champagne bg-white text-charcoal/80 hover:border-wine/40'
                          }`}
                        >
                          <span
                            className="h-4 w-4 rounded-full border border-black/15"
                            style={{ backgroundColor: variant.primary }}
                          />
                          <span
                            className="h-3 w-3 rounded-full border border-black/15 -ml-2"
                            style={{ backgroundColor: variant.accent }}
                          />
                          <span>{variant.name.split('&')[0].trim()}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Info, What's Included (from plans), Live Demo & Use This Design CTAs */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-wine/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-wine mb-2">
                  <Sparkles size={12} className="text-gold" />
                  <span>{template.category} · From {getMinPlanPriceDisplay()}</span>
                </div>
                <h1 className="font-heading text-3xl sm:text-4xl font-bold text-wine tracking-tight">
                  {templateDisplayName}
                </h1>
                <p className="mt-2 font-body text-[15px] sm:text-base font-medium text-[#0E4D4F]">
                  {template.shortDescription}
                </p>
                <p className="mt-2 font-body text-sm text-charcoal/80 leading-relaxed">
                  {template.description}
                </p>
              </div>

              {/* What's Included (derived from siteConfig.plans) */}
              <div className="rounded-2xl border border-champagne/70 bg-[#FAF7F2]/85 p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-wine">
                    Choose a Plan for This Design
                  </h2>
                  <Link to="/#pricing" className="text-xs font-semibold text-[#0E4D4F] underline underline-offset-4">
                    Compare all
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  {Object.values(siteConfig.plans).map((pl) => {
                    const isPlanSelected = selectedPlan === pl.id;
                    return (
                      <button
                        key={pl.id}
                        type="button"
                        onClick={() => setSelectedPlan(pl.id)}
                        aria-pressed={isPlanSelected}
                        className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                          isPlanSelected
                            ? 'border-wine bg-white ring-2 ring-wine/25 shadow-sm'
                            : 'border-champagne/80 bg-white/80 hover:border-wine/40'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold text-wine">
                          <span>{pl.name}</span>
                          <span>{pl.priceDisplay}</span>
                        </div>
                        <ul className="mt-2 space-y-1 text-[11px] text-charcoal/80">
                          <li>• {pl.namedLinks} named {pl.namedLinks === 1 ? 'link' : 'links'}</li>
                          <li>• {pl.liveUpdates === 'unlimited' ? 'Unlimited' : pl.liveUpdates} live {pl.liveUpdates === 1 ? 'update' : 'updates'}</li>
                          <li>• {pl.windowMonths}-month edit window</li>
                          <li>• {pl.customAudio ? 'Custom audio upload' : 'Curated music'}</li>
                          <li>• {pl.supportLabel}</li>
                        </ul>
                      </button>
                    );
                  })}
                </div>
                <div className="rounded-xl border border-champagne/60 bg-white/85 px-4 py-3 text-xs text-charcoal/80 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-wine">
                      Selected: {activePlanConfig.name} ({activePlanConfig.priceDisplay})
                    </span>
                    <span className="text-[11px] text-charcoal/65">{siteConfig.gstNote}</span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-charcoal/75">
                    {[
                      commonPlanFeatures.designs,
                      commonPlanFeatures.reveal,
                      commonPlanFeatures.openLink,
                      commonPlanFeatures.hindiToggle,
                      commonPlanFeatures.mapsAndCalendar,
                      commonPlanFeatures.rsvpDashboard,
                      ...(activePlanConfig.customPaletteGuidance ? ['Custom palette & typography guidance'] : []),
                    ].map((shared) => (
                      <span key={shared} className="inline-flex items-center gap-1">
                        <Check size={12} className="text-[#0E4D4F]" />
                        <span>{shared}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Primary CTAs */}
              <div className="space-y-2 pt-1">
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to={startDraftHref}
                    onClick={() => trackEvent('plan_clicked', { plan: selectedPlan, template: template.id })}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#512D38] via-[#6B3D4A] to-[#8C3A50] px-7 py-3 text-xs sm:text-sm font-semibold text-[#FAF7F2] shadow-lg transition hover:brightness-110 border border-[#B69A70]/50"
                  >
                    <Edit3 size={15} className="text-[#E3D3AE]" />
                    <span>
                      Start free draft · {getPlanConfig(selectedPlan).name} ({getPlanConfig(selectedPlan).priceDisplay})
                    </span>
                  </Link>

                  <Link
                    to="/#pricing"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#512D38]/30 bg-white px-6 py-3 text-xs sm:text-sm font-semibold text-[#512D38] transition hover:bg-[#FAF7F2]"
                  >
                    <span>Compare plans</span>
                  </Link>

                  <Link
                    to={`/demo/${template.id}`}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#0E4D4F] px-6 py-3 text-xs sm:text-sm font-semibold text-[#FAF7F2] shadow-lg transition hover:bg-[#093839]"
                  >
                    <Play size={15} className="text-[#E3D3AE] fill-current" />
                    <span>Open live demo</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => scrollToLiveSection('live-invite-stage')}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-champagne bg-white px-5 py-3 text-xs font-semibold text-wine transition hover:bg-ivory cursor-pointer"
                  >
                    <Eye size={14} className="text-gold" />
                    <span>Test with your names</span>
                  </button>
                </div>
                <p className="text-xs text-charcoal/65">
                  No payment needed to try — edit details, preview your invite, and pay only when you publish.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── "Preview with your names" Live Form ─── */}
      <div id="live-invite-stage" ref={liveStageRef} className="bg-[#FAF7F2] border-b border-[#E9D8CC] py-3.5 px-4 sm:px-6 relative z-30 shadow-xs scroll-mt-16">
        <div className="container-custom mx-auto max-w-5xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#B69A70] animate-ping" />
                <span className="font-heading text-sm sm:text-base font-bold text-wine tracking-wide">
                  Preview with your names:
                </span>
              </div>

              {/* Desktop / Mobile Preview Viewport Switcher */}
              <div className="flex items-center rounded-full border border-champagne bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  aria-label="Desktop full width preview"
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    previewDevice === 'desktop' ? 'bg-[#0E4D4F] text-white' : 'text-charcoal/70 hover:text-wine'
                  }`}
                >
                  <Monitor size={12} />
                  <span className="hidden sm:inline">Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  aria-label="Mobile WhatsApp frame preview"
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    previewDevice === 'mobile' ? 'bg-[#0E4D4F] text-white' : 'text-charcoal/70 hover:text-wine'
                  }`}
                >
                  <Smartphone size={12} />
                  <span className="hidden sm:inline">Mobile</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1 max-w-2xl">
              <div>
                <label className="sr-only">Bride's Name</label>
                <div className="relative">
                  <input
                    type="text"
                    value={dynamicContent.brideName || ''}
                    onChange={(e) =>
                      setDynamicContent((prev) => ({ ...prev, brideName: e.target.value }))
                    }
                    placeholder="Bride's Name (e.g. Ananya)"
                    className="w-full px-3.5 py-2 min-h-[44px] rounded-xl border border-champagne bg-white text-xs text-charcoal font-medium focus:outline-none focus:ring-2 focus:ring-wine/20 focus:border-wine transition-all"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] uppercase font-bold text-gold pointer-events-none">
                    Bride
                  </span>
                </div>
              </div>

              <div>
                <label className="sr-only">Groom's Name</label>
                <div className="relative">
                  <input
                    type="text"
                    value={dynamicContent.groomName || ''}
                    onChange={(e) =>
                      setDynamicContent((prev) => ({ ...prev, groomName: e.target.value }))
                    }
                    placeholder="Groom's Name (e.g. Kabir)"
                    className="w-full px-3.5 py-2 min-h-[44px] rounded-xl border border-champagne bg-white text-xs text-charcoal font-medium focus:outline-none focus:ring-2 focus:ring-wine/20 focus:border-wine transition-all"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] uppercase font-bold text-gold pointer-events-none">
                    Groom
                  </span>
                </div>
              </div>

              <div>
                <label className="sr-only">Guest / Family Name</label>
                <div className="relative">
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Guest Name (e.g. Sharma Family)"
                    className="w-full px-3.5 py-2 min-h-[44px] rounded-xl border border-champagne bg-white text-xs text-charcoal font-medium focus:outline-none focus:ring-2 focus:ring-wine/20 focus:border-wine transition-all"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] uppercase font-bold text-gold pointer-events-none">
                    Guest
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle CSS SVG Watermark Overlay (zero repeated DOM text nodes) */}
      <div
        className="fixed inset-0 pointer-events-none z-30 overflow-hidden select-none"
        style={{ backgroundImage: PREVIEW_WATERMARK_SVG, backgroundRepeat: 'repeat' }}
        aria-hidden="true"
      />

      {/* Main Preview Container */}
      <div ref={previewRef} className={`w-full relative z-10 scroll-mt-[60px] transition-all ${previewDevice === 'mobile' ? 'bg-stone-900 py-8 px-3' : ''}`}>
        <div
          className={
            previewDevice === 'mobile'
              ? 'mx-auto max-w-[390px] overflow-hidden rounded-[36px] border-[6px] border-[#C8A253]/60 shadow-[0_28px_70px_rgba(0,0,0,0.6)]'
              : 'w-full'
          }
        >
          <TemplateRenderer
            template={themedPreviewTemplate}
            content={{ ...dynamicContent, paletteOverride: activeVariant }}
            guestName={guestName}
            isPreview={true}
          />
        </div>
      </div>

      {/* Floating Bottom Right Action: Start free draft Button */}
      <div className="fixed bottom-6 right-6 z-40 pointer-events-none">
        <Link
          to={startDraftHref}
          onClick={() => trackEvent('plan_clicked', { plan: selectedPlan, template: template.id })}
          className="pointer-events-auto px-7 py-3.5 rounded-full bg-gradient-to-r from-[#512D38] via-[#6B3D4A] to-[#8C3A50] hover:from-[#3E212A] hover:to-[#732F42] text-[#FAF7F2] font-body font-semibold text-xs sm:text-sm shadow-2xl hover:scale-105 active:scale-95 flex items-center gap-2 border border-[#B69A70]/50 transition-all cursor-pointer"
        >
          <Edit3 size={15} className="text-[#B69A70]" />
          <span>Start free draft</span>
        </Link>
      </div>
    </div>
  );
}

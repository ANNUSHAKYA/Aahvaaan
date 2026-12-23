/**
 * Central Configuration & Plan Rules for Aahvaaan by Vow & Vision
 *
 * Rules:
 * - Single source of truth for all plans, limits, features, and business metadata.
 * - Components and server actions must import `plans` / `getPlanConfig` rather than hard-coding numbers.
 */

export type PlanId = 'starter' | 'signature' | 'luxury';

export interface PlanLimits {
  id: PlanId;
  name: string;
  priceInr: number;
  priceDisplay: string;
  namedLinks: number;
  liveUpdates: number | 'unlimited';
  windowMonths: number;
}

export const plans: Record<PlanId, PlanLimits> = {
  starter: {
    id: 'starter',
    name: 'Starter',
    priceInr: 999,
    priceDisplay: '₹999',
    namedLinks: 1,
    liveUpdates: 1,
    windowMonths: 3,
  },
  signature: {
    id: 'signature',
    name: 'Signature',
    priceInr: 1749,
    priceDisplay: '₹1,749',
    namedLinks: 10,
    liveUpdates: 5,
    windowMonths: 9,
  },
  luxury: {
    id: 'luxury',
    name: 'Luxury',
    priceInr: 2999,
    priceDisplay: '₹2,999',
    namedLinks: 25,
    liveUpdates: 'unlimited',
    windowMonths: 9,
  },
};

export function getPlanConfig(planId?: string | null): PlanLimits {
  if (planId === 'starter' || planId === 'signature' || planId === 'luxury') {
    return plans[planId];
  }
  return plans.signature;
}

export interface FeatureFlags {
  liveUpdates: boolean;
  calendar: boolean;
  maps: boolean;
  music: boolean;
  rsvpInbox: boolean;
  dashboard: boolean;
  rsvpInboxLive?: boolean;
}

export interface PricingPlan {
  id: PlanId;
  name: string;
  price: number;
  priceDisplay: string;
  tagline: string;
  description: string;
  popular?: boolean;
  badge?: string;
  ctaText: string;
  features: string[];
}

export interface PricingPlans {
  starter: PricingPlan;
  signature: PricingPlan;
  luxury: PricingPlan;
}

export interface AddonPack {
  id: string;
  orderType: 'addon_links' | 'addon_updates';
  quantity: number;
  priceInr: number;
  label: string;
}

export interface TestimonialEntry {
  name: string;
  city: string;
  quote: string;
}

export interface SiteConfig {
  brandName: string;
  businessName: string;
  websiteName: string;
  tagline: string;
  domain: string;
  whatsappNumber: string;
  email: string;
  instagram: string;
  instagramHandle: string;
  location: string;
  currency: string;
  upiId: string;
  payeeName: string;
  phonePeQrImage: string;
  walletBalance: number;
  plans: Record<PlanId, PlanLimits>;
  features: FeatureFlags;
  pricing: PricingPlans;
  addons: {
    linksPacks: AddonPack[];
    updatesPacks: AddonPack[];
  };
  gstNote: string;
  support: {
    replyTime: string;
  };
  media: {
    heroPoster: string;
    heroVideoMp4: string;
    heroVideoWebm: string;
    openLinkScreenshot: string;
    namedEnvelopeScreenshot: string;
  };
  testimonials: TestimonialEntry[];
}

const features: FeatureFlags = {
  liveUpdates: true,
  calendar: true,
  maps: true,
  music: true,
  rsvpInbox: true,
  dashboard: true,
  rsvpInboxLive: true,
};

export function buildPlanFeatureList(planId: PlanId, featureFlags: FeatureFlags = features): string[] {
  const p = plans[planId];
  const updatesText =
    p.liveUpdates === 'unlimited'
      ? `Unlimited live updates for ${p.windowMonths} months`
      : `${p.liveUpdates} live ${p.liveUpdates === 1 ? 'update' : 'updates'} within ${p.windowMonths} months`;

  if (planId === 'starter') {
    return [
      '1 open link for all guests',
      `${p.namedLinks} named link with personalized envelope`,
      'Google Maps venue navigation',
      'Add to Calendar event link',
      'Mobile-friendly responsive page',
      updatesText,
    ];
  }

  if (planId === 'signature') {
    return [
      '1 open link for family groups',
      `${p.namedLinks} named links with personalized envelopes`,
      'Tap-to-light diya reveal & wedding shehnai',
      `${p.liveUpdates} live updates for ${p.windowMonths} months after publish`,
      'Google Maps navigation & calendar files',
      'Ceremony schedule & event details',
      featureFlags.rsvpInbox
        ? 'RSVP replies in your dashboard'
        : 'RSVP replies in your dashboard (Coming soon)',
    ];
  }

  return [
    '1 open link for all guests',
    `${p.namedLinks} named links for your closest families`,
    'All Signature interactive features & custom audio',
    updatesText,
    `Priority 1-on-1 WhatsApp setup support (${supportConfig.replyTime})`,
    'Custom palette and typography guidance',
  ];
}

const supportConfig = {
  replyTime: 'within 24 hours',
};

export interface PlanComparisonRow {
  feature: string;
  starter: string;
  signature: string;
  luxury: string;
}

export function buildPlanComparisonRows(featureFlags: FeatureFlags = features): PlanComparisonRow[] {
  return [
    {
      feature: 'Designs',
      starter: 'All designs',
      signature: 'All designs',
      luxury: 'All designs',
    },
    {
      feature: 'Open link',
      starter: 'Included',
      signature: 'Included',
      luxury: 'Included',
    },
    {
      feature: 'Named links',
      starter: `${plans.starter.namedLinks} named link`,
      signature: `${plans.signature.namedLinks} named links`,
      luxury: `${plans.luxury.namedLinks} named links`,
    },
    {
      feature: 'Live updates',
      starter: `${plans.starter.liveUpdates} update`,
      signature: `${plans.signature.liveUpdates} updates`,
      luxury: 'Unlimited',
    },
    {
      feature: 'Edit window',
      starter: `${plans.starter.windowMonths} months`,
      signature: `${plans.signature.windowMonths} months`,
      luxury: `${plans.luxury.windowMonths} months`,
    },
    {
      feature: 'Maps and calendar',
      starter: 'Included',
      signature: 'Included',
      luxury: 'Included',
    },
    {
      feature: 'Music',
      starter: 'Curated library',
      signature: 'Library + custom',
      luxury: 'Library + custom',
    },
    {
      feature: 'RSVP dashboard',
      starter: featureFlags.rsvpInbox ? 'Included' : 'Coming soon',
      signature: featureFlags.rsvpInbox ? 'Included' : 'Coming soon',
      luxury: featureFlags.rsvpInbox ? 'Included' : 'Coming soon',
    },
    {
      feature: 'Hindi toggle',
      starter: 'EN | हिं',
      signature: 'EN | हिं',
      luxury: 'EN | हिं',
    },
    {
      feature: 'Custom audio',
      starter: 'Included',
      signature: 'Included',
      luxury: 'Included',
    },
    {
      feature: 'WhatsApp setup help',
      starter: `Standard (${supportConfig.replyTime})`,
      signature: `Standard (${supportConfig.replyTime})`,
      luxury: `1-on-1 help (${supportConfig.replyTime})`,
    },
  ];
}

export const siteConfig: SiteConfig = {
  plans,
  features,
  gstNote: 'All prices are inclusive of GST.',
  support: supportConfig,
  media: {
    heroPoster: '/hero-couple.webp',
    heroVideoMp4: '/hero-demo.mp4',
    heroVideoWebm: '/hero-demo.webm',
    openLinkScreenshot: '/images/demo-open-link.webp',
    namedEnvelopeScreenshot: '/images/demo-named-envelope.webp',
  },

  addons: {
    linksPacks: [
      { id: 'links-20', orderType: 'addon_links', quantity: 20, priceInr: 499, label: '+20 Named Links' },
      { id: 'links-50', orderType: 'addon_links', quantity: 50, priceInr: 999, label: '+50 Named Links' },
    ],
    updatesPacks: [
      { id: 'updates-5', orderType: 'addon_updates', quantity: 5, priceInr: 399, label: '+5 Live Updates' },
    ],
  },

  pricing: {
    starter: {
      id: 'starter',
      name: plans.starter.name,
      price: plans.starter.priceInr,
      priceDisplay: plans.starter.priceDisplay,
      tagline: 'Essential digital wedding invitation for WhatsApp.',
      description: 'Ideal for intimate weddings or quick announcements.',
      popular: false,
      ctaText: 'Choose Starter',
      features: buildPlanFeatureList('starter', features),
    },
    signature: {
      id: 'signature',
      name: plans.signature.name,
      price: plans.signature.priceInr,
      priceDisplay: plans.signature.priceDisplay,
      tagline: 'Our premier package with diya reveal and personal family envelopes.',
      description: 'Everything you need for an unforgettable Indian wedding invitation.',
      popular: true,
      badge: 'Most Popular',
      ctaText: 'Choose Signature',
      features: buildPlanFeatureList('signature', features),
    },
    luxury: {
      id: 'luxury',
      name: plans.luxury.name,
      price: plans.luxury.priceInr,
      priceDisplay: plans.luxury.priceDisplay,
      tagline: 'The complete royal experience with dedicated design assistance.',
      description: 'For grand celebrations needing bespoke touches and extra named links.',
      popular: false,
      ctaText: 'Choose Luxury',
      features: buildPlanFeatureList('luxury', features),
    },
  },

  // Real couple testimonials (minimum 3 verified entries required before rendering on homepage)
  testimonials: [],

  // Brand & Site metadata
  brandName: 'Aahvaaan by Vow & Vision',
  businessName: 'Vow & Vision',
  websiteName: 'Aahvaaan',
  tagline: 'Interactive wedding invitations, shared in one link.',
  domain: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.aahvaaan.com',

  // Contact points (read from env vars)
  whatsappNumber:
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
    process.env.VITE_WHATSAPP_NUMBER ||
    '918796715590',
  email:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL ||
    process.env.VITE_CONTACT_EMAIL ||
    'hello@aahvaaan.com',

  instagram: 'https://instagram.com/aahvaaan.invites',
  instagramHandle: '@aahvaaan.invites',
  location: 'Jaipur & Delhi NCR, India',
  currency: '₹',

  // Payment configuration
  upiId:
    process.env.NEXT_PUBLIC_UPI_ID ||
    process.env.VITE_UPI_ID ||
    'annushakya94526@ybl',
  payeeName:
    process.env.NEXT_PUBLIC_PAYEE_NAME ||
    process.env.VITE_PAYEE_NAME ||
    'ANNU SHAKYA DO RAJVEER SINGH',
  phonePeQrImage: '/payment/phonepe-qr.jpg',
  walletBalance: 0,
};

export function isValidWhatsAppNumber(phone: string): boolean {
  if (!phone) return false;
  const clean = phone.replace(/[^0-9]/g, '');
  return clean.length >= 10 && clean.length <= 15;
}

export function isValidEmail(email: string): boolean {
  if (!email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function getWhatsAppUrl(message?: string, customPhone?: string): string {
  const target = customPhone || siteConfig.whatsappNumber;
  const clean = target.replace(/[^0-9]/g, '');
  const base = `https://wa.me/${clean}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export default siteConfig;

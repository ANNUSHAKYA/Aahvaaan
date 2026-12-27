/**
 * Central Configuration & Plan Rules for Aahvaaan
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
  customAudio: boolean;
  supportLabel: string;
  supportHours: number;
  whatsappSetupCall: boolean;
  customPaletteGuidance: boolean;
}

export const commonPlanFeatures = {
  designs: 'All designs',
  reveal: 'Diya / gate reveal',
  curatedMusic: 'Curated music library',
  hindiToggle: 'EN | हिं',
  mapsAndCalendar: 'Maps & calendar',
  rsvpDashboard: 'RSVP dashboard',
  openLink: '1 open link',
} as const;

export const plans: Record<PlanId, PlanLimits> = {
  starter: {
    id: 'starter',
    name: 'Starter',
    priceInr: 999,
    priceDisplay: '₹999',
    namedLinks: 1,
    liveUpdates: 1,
    windowMonths: 3,
    customAudio: false,
    supportLabel: 'Reply within 48 hours',
    supportHours: 48,
    whatsappSetupCall: false,
    customPaletteGuidance: false,
  },
  signature: {
    id: 'signature',
    name: 'Signature',
    priceInr: 1749,
    priceDisplay: '₹1,749',
    namedLinks: 10,
    liveUpdates: 5,
    windowMonths: 9,
    customAudio: true,
    supportLabel: 'Reply within 24 hours',
    supportHours: 24,
    whatsappSetupCall: false,
    customPaletteGuidance: false,
  },
  luxury: {
    id: 'luxury',
    name: 'Luxury',
    priceInr: 2999,
    priceDisplay: '₹2,999',
    namedLinks: 25,
    liveUpdates: 'unlimited',
    windowMonths: 9,
    customAudio: true,
    supportLabel: '1-on-1 WhatsApp setup call',
    supportHours: 24,
    whatsappSetupCall: true,
    customPaletteGuidance: true,
  },
};

export function getPlanConfig(planId?: string | null): PlanLimits {
  if (planId === 'starter' || planId === 'signature' || planId === 'luxury') {
    return plans[planId];
  }
  return plans.signature;
}

export function getMinPlanPrice(): number {
  return Math.min(...Object.values(plans).map((p) => p.priceInr));
}

export function getMinPlanPriceDisplay(): string {
  return `₹${getMinPlanPrice().toLocaleString('en-IN')}`;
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
  walletBalance: number;
  plans: Record<PlanId, PlanLimits>;
  features: FeatureFlags;
  pricing: PricingPlans;
  addons: {
    linksPacks: AddonPack[];
    updatesPacks: AddonPack[];
    doneForYouSetup: {
      id: string;
      priceInr: number;
      priceDisplay: string;
      label: string;
      description: string;
    };
  };
  gstNote: string;
  support: {
    replyTime: string;
  };
  legal: {
    reviewed: boolean;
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

const supportConfig = {
  replyTime: 'within 24 hours',
};

export function buildPlanFeatureList(planId: PlanId, featureFlags: FeatureFlags = features): string[] {
  const p = plans[planId];
  const updatesText =
    p.liveUpdates === 'unlimited'
      ? `Unlimited live updates (${p.windowMonths}-month edit window)`
      : `${p.liveUpdates} live ${p.liveUpdates === 1 ? 'update' : 'updates'} (${p.windowMonths}-month edit window)`;
  const linksText = `${p.namedLinks} named ${p.namedLinks === 1 ? 'link' : 'links'} with personal ${p.namedLinks === 1 ? 'envelope' : 'envelopes'}`;

  const list: string[] = [
    `${commonPlanFeatures.designs}, ${commonPlanFeatures.reveal.toLowerCase()} & ${commonPlanFeatures.curatedMusic.toLowerCase()}`,
    `${commonPlanFeatures.openLink} + ${linksText}`,
    updatesText,
    p.customAudio
      ? `Custom audio upload + Hindi toggle (${commonPlanFeatures.hindiToggle})`
      : `Hindi toggle (${commonPlanFeatures.hindiToggle}), maps & add-to-calendar`,
  ];

  if (p.customAudio) {
    list.push(
      featureFlags.rsvpInbox
        ? 'Maps, add-to-calendar & RSVP dashboard'
        : 'Maps & add-to-calendar (RSVP dashboard Coming soon)'
    );
  } else {
    list.push(featureFlags.rsvpInbox ? 'RSVP dashboard included' : 'RSVP dashboard (Coming soon)');
  }

  list.push(p.whatsappSetupCall ? p.supportLabel : `Support: ${p.supportLabel.toLowerCase()}`);

  if (p.customPaletteGuidance) {
    list.push('Custom palette and typography guidance');
  }

  return list;
}

export interface PlanComparisonRow {
  feature: string;
  starter: string;
  signature: string;
  luxury: string;
}

export function buildPlanComparisonRows(featureFlags: FeatureFlags = features): PlanComparisonRow[] {
  const formatUpdates = (val: number | 'unlimited') =>
    val === 'unlimited' ? 'Unlimited' : `${val} ${val === 1 ? 'update' : 'updates'}`;

  return [
    {
      feature: 'Designs',
      starter: commonPlanFeatures.designs,
      signature: commonPlanFeatures.designs,
      luxury: commonPlanFeatures.designs,
    },
    {
      feature: 'Diya / gate reveal',
      starter: 'Included',
      signature: 'Included',
      luxury: 'Included',
    },
    {
      feature: 'Open link',
      starter: commonPlanFeatures.openLink,
      signature: commonPlanFeatures.openLink,
      luxury: commonPlanFeatures.openLink,
    },
    {
      feature: 'Named links',
      starter: `${plans.starter.namedLinks} named link`,
      signature: `${plans.signature.namedLinks} named links`,
      luxury: `${plans.luxury.namedLinks} named links`,
    },
    {
      feature: 'Live updates',
      starter: formatUpdates(plans.starter.liveUpdates),
      signature: formatUpdates(plans.signature.liveUpdates),
      luxury: formatUpdates(plans.luxury.liveUpdates),
    },
    {
      feature: 'Edit window',
      starter: `${plans.starter.windowMonths} months`,
      signature: `${plans.signature.windowMonths} months`,
      luxury: `${plans.luxury.windowMonths} months`,
    },
    {
      feature: 'Curated music',
      starter: 'Included',
      signature: 'Included',
      luxury: 'Included',
    },
    {
      feature: 'Custom audio',
      starter: plans.starter.customAudio ? 'Included' : 'Not included',
      signature: plans.signature.customAudio ? 'Included' : 'Not included',
      luxury: plans.luxury.customAudio ? 'Included' : 'Not included',
    },
    {
      feature: 'Hindi toggle',
      starter: commonPlanFeatures.hindiToggle,
      signature: commonPlanFeatures.hindiToggle,
      luxury: commonPlanFeatures.hindiToggle,
    },
    {
      feature: 'Maps and calendar',
      starter: 'Included',
      signature: 'Included',
      luxury: 'Included',
    },
    {
      feature: 'RSVP dashboard',
      starter: featureFlags.rsvpInbox ? 'Included' : 'Coming soon',
      signature: featureFlags.rsvpInbox ? 'Included' : 'Coming soon',
      luxury: featureFlags.rsvpInbox ? 'Included' : 'Coming soon',
    },
    {
      feature: 'Support',
      starter: plans.starter.supportLabel,
      signature: plans.signature.supportLabel,
      luxury: plans.luxury.supportLabel,
    },
    {
      feature: 'Custom palette & typography guidance',
      starter: plans.starter.customPaletteGuidance ? 'Included' : '—',
      signature: plans.signature.customPaletteGuidance ? 'Included' : '—',
      luxury: plans.luxury.customPaletteGuidance ? 'Included' : '—',
    },
  ];
}

export interface FaqItem {
  q: string;
  a: string;
}

export function buildHomeFaqs(
  emailAddress: string,
  featureFlags: FeatureFlags = features
): FaqItem[] {
  return [
    {
      q: 'Can I change details after I publish?',
      a: `Yes. Drafts can be edited freely before publishing; live updates after publishing depend on your plan: ${plans.starter.name} includes ${plans.starter.liveUpdates} update (${plans.starter.windowMonths}-month window), ${plans.signature.name} includes ${plans.signature.liveUpdates} updates (${plans.signature.windowMonths}-month window), and ${plans.luxury.name} includes unlimited updates (${plans.luxury.windowMonths}-month window).`,
    },
    {
      q: "What's included in an order?",
      a: `Every plan includes all designs, diya or gate reveal, curated music, Hindi toggle (${commonPlanFeatures.hindiToggle}), maps, calendar, RSVP dashboard, and ${commonPlanFeatures.openLink}. Named links, live updates, edit window, custom audio, and support scale by plan: ${plans.starter.name} (${plans.starter.namedLinks} named link, ${plans.starter.liveUpdates} update, ${plans.starter.windowMonths} months, reply within ${plans.starter.supportHours} hours), ${plans.signature.name} (${plans.signature.namedLinks} named links, ${plans.signature.liveUpdates} updates, ${plans.signature.windowMonths} months, custom audio, reply within ${plans.signature.supportHours} hours), ${plans.luxury.name} (${plans.luxury.namedLinks} named links, unlimited updates, ${plans.luxury.windowMonths} months, custom audio, 1-on-1 WhatsApp setup call, custom palette and typography guidance).`,
    },
    {
      q: "What's the difference between an open link and a named link?",
      a: 'An open link is the same for everyone; a named link greets one household by name.',
    },
    {
      q: 'Do guests need to install or sign up for anything?',
      a: 'No, it opens in the phone browser from WhatsApp.',
    },
    {
      q: 'How do guests reply?',
      a: featureFlags.rsvpInbox
        ? 'Guests open your invitation link, choose Yes or No, select their party size and optional event or meal preferences, and add a short note. Replies appear immediately in your Aahvaaan RSVP dashboard, and named-link guests can update their reply anytime.'
        : 'Coming soon — RSVP replies in your dashboard. Guests can confirm their presence directly via your WhatsApp contact button in the meantime.',
    },
    {
      q: 'Can I add more named links later?',
      a: 'Yes. You can purchase additional named link packs anytime from your invitation editor or message us on WhatsApp.',
    },
    {
      q: 'What happens after 9 months?',
      a: `Editing locks after your plan's edit window (${plans.starter.windowMonths} months for ${plans.starter.name}, ${plans.signature.windowMonths} months for ${plans.signature.name} and ${plans.luxury.name}). Your published invitation remains viewable while hosted on Aahvaaan unless you archive or delete it.`,
    },
    {
      q: 'How do I pay and when is the invitation ready?',
      a: 'Create a free draft, preview it with your details, and pay only when you publish.',
    },
    {
      q: 'How is this different from a PDF or video invite?',
      a: 'A static file cannot play background music, guide your guests with Google Maps navigation, or let you update venue changes after sending. Aahvaaan gives your guests an interactive celebration page that updates live on every shared link.',
    },
    {
      q: 'Can I change the music or photos?',
      a: `Yes. Every plan includes curated wedding melodies and photo gallery uploads. ${plans.signature.name} and ${plans.luxury.name} also allow uploading your own custom audio track.`,
    },
    {
      q: 'Can the invitation show Hindi text?',
      a: `Yes. Guests can toggle between English and Hindi (${commonPlanFeatures.hindiToggle}) on every plan for couple names, shlokas, family notes, ceremonies, and venue names.`,
    },
    {
      q: 'How do I reach you if I need help?',
      a: `For general questions before purchasing, message us via the WhatsApp chat button or email ${emailAddress} (replies ${supportConfig.replyTime}). After ordering, plan-specific support follows your package: ${plans.starter.name} replies within ${plans.starter.supportHours} hours, ${plans.signature.name} replies within ${plans.signature.supportHours} hours, and ${plans.luxury.name} includes a 1-on-1 WhatsApp setup call.`,
    },
  ];
}

export function getHomeSeoMeta() {
  return {
    title: `Digital Wedding Invitation India: WhatsApp Invites from ${plans.starter.priceDisplay} | Aahvaaan`,
    description: `Digital wedding invites from ${plans.starter.priceDisplay} with a diya reveal, named guest links, Hindi toggle, maps & music in one WhatsApp link.`,
  };
}

export function getTemplateSeoMeta(tmpl: { id: string; name: string; shortDescription: string }) {
  const minPriceDisplay = getMinPlanPriceDisplay();
  const detailed = `${tmpl.shortDescription} Starts from ${minPriceDisplay} with ${commonPlanFeatures.reveal.toLowerCase()}, ${plans.starter.namedLinks}–${plans.luxury.namedLinks} named links, ${commonPlanFeatures.hindiToggle} toggle, maps & RSVP.`;
  const compact = `${tmpl.shortDescription} Starts from ${minPriceDisplay} with named links, ${commonPlanFeatures.hindiToggle} & RSVP.`;
  const fallback = `${tmpl.shortDescription} From ${minPriceDisplay} on Aahvaaan.`;
  const description =
    detailed.length <= 158 ? detailed : compact.length <= 158 ? compact : fallback;
  return {
    title: `${tmpl.name} – Luxury Indian Wedding Invitation | Aahvaaan`,
    description,
  };
}

export const siteConfig: SiteConfig = {
  plans,
  features,
  gstNote: 'All prices are inclusive of GST.',
  support: supportConfig,
  legal: {
    reviewed: false,
  },
  media: {
    heroPoster: '/hero-couple.webp',
    heroVideoMp4: '/hero-demo.mp4',
    heroVideoWebm: '/hero-demo.webm',
    openLinkScreenshot: '/images/phone-open-link-v2.webp',
    namedEnvelopeScreenshot: '/images/phone-named-link-v2.webp',
  },

  addons: {
    linksPacks: [
      { id: 'links-20', orderType: 'addon_links', quantity: 20, priceInr: 499, label: '+20 Named Links' },
      { id: 'links-50', orderType: 'addon_links', quantity: 50, priceInr: 999, label: '+50 Named Links' },
    ],
    updatesPacks: [
      { id: 'updates-5', orderType: 'addon_updates', quantity: 5, priceInr: 399, label: '+5 Live Updates' },
    ],
    doneForYouSetup: {
      id: 'done-for-you-setup',
      priceInr: 799,
      priceDisplay: '₹799',
      label: 'Done-for-you setup & formatting',
      description: 'Send your PDF, card photo, or details on WhatsApp and our team sets up your draft in English & Hindi.',
    },
  },

  pricing: {
    starter: {
      id: 'starter',
      name: plans.starter.name,
      price: plans.starter.priceInr,
      priceDisplay: plans.starter.priceDisplay,
      tagline: `Interactive design, diya reveal, ${plans.starter.namedLinks} named link & curated music.`,
      description: 'Ideal for intimate weddings or quick announcements.',
      popular: false,
      ctaText: 'Start free draft',
      features: buildPlanFeatureList('starter', features),
    },
    signature: {
      id: 'signature',
      name: plans.signature.name,
      price: plans.signature.priceInr,
      priceDisplay: plans.signature.priceDisplay,
      tagline: `${plans.signature.namedLinks} named envelopes, custom audio & ${plans.signature.liveUpdates} live updates.`,
      description: 'Everything you need for an unforgettable Indian wedding invitation.',
      popular: true,
      badge: 'Best value',
      ctaText: 'Start free draft',
      features: buildPlanFeatureList('signature', features),
    },
    luxury: {
      id: 'luxury',
      name: plans.luxury.name,
      price: plans.luxury.priceInr,
      priceDisplay: plans.luxury.priceDisplay,
      tagline: `${plans.luxury.namedLinks} named links, unlimited updates & 1-on-1 WhatsApp setup call.`,
      description: 'For grand celebrations needing bespoke touches and extra named links.',
      popular: false,
      ctaText: 'Start free draft',
      features: buildPlanFeatureList('luxury', features),
    },
  },

  // Real couple testimonials (minimum 3 verified entries required before rendering on homepage)
  testimonials: [],

  // Brand & Site metadata
  brandName: 'Aahvaaan',
  businessName: 'Aahvaaan',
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

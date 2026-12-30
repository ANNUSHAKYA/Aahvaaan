export interface TemplateChapter {
  id: string;
  label: string;
  labelHi?: string;
}

export interface TemplateMotionProfile {
  smoothScroll: boolean;
  depthTilt: boolean;
  ambientParticles: boolean;
  particleTint: string;
}

export interface TemplateColorVariant {
  id: string;
  name: string;
  primary: string;
  accent: string;
  parchment: string;
  textDark: string;
}

export interface TemplateTheme {
  id: string;
  name: string;
  badge: string;
  colors: {
    primary: string;
    accent: string;
    parchment: string;
    textDark: string;
  };
  colorVariants: TemplateColorVariant[];
  fonts: {
    display: string;
    body: string;
    hindi: string;
  };
  motion?: TemplateMotionProfile;
  chapters?: TemplateChapter[];
  assets: {
    doorLeft: string;
    doorRight: string;
    heroMandap: string;
    courtyardFountain: string;
    rsvpBackdrop: string;
    ceremonies: {
      haldi: string;
      mehendi: string;
      baraat: string;
      vivaah: string;
      sangeet: string;
      reception: string;
    };
  };
}

export const DEFAULT_TEMPLATE_MOTION: TemplateMotionProfile = {
  smoothScroll: true,
  depthTilt: true,
  ambientParticles: true,
  particleTint: '#D4AF37',
};

export const TEMPLATE_ALIASES: Record<string, string> = {
  'shahi-rajwada': 'rajwada-sandhya',
  'royal-maroon-and-gold': 'rajwada-sandhya',
  'maharaja-royal': 'rajwada-sandhya',
  'shahi-patra': 'rajwada-sandhya',
};

export function resolveTemplateSlug(slug?: string | null): 'mor-pankh' | 'rajwada-sandhya' | 'gulbahaar' | 'lifafa' {
  if (!slug) return 'mor-pankh';
  const normalized = TEMPLATE_ALIASES[slug] || slug;
  if (normalized === 'rajwada-sandhya') return 'rajwada-sandhya';
  if (normalized === 'gulbahaar') return 'gulbahaar';
  if (normalized === 'lifafa') return 'lifafa';
  return 'mor-pankh';
}

export const TEMPLATES: Record<string, TemplateTheme> = {
  'mor-pankh': {
    id: 'mor-pankh',
    name: 'Mor Pankh',
    badge: '№ 01 · Signature',
    colors: {
      primary: '#0E4D4F',
      accent: '#C8A253',
      parchment: '#FAF7F2',
      textDark: '#082D2E',
    },
    colorVariants: [
      {
        id: 'peacock-teal',
        name: 'Peacock Teal & Gold',
        primary: '#0E4D4F',
        accent: '#C8A253',
        parchment: '#FAF7F2',
        textDark: '#082D2E',
      },
      {
        id: 'emerald-champagne',
        name: 'Emerald & Champagne',
        primary: '#144D3E',
        accent: '#D4AF37',
        parchment: '#FBF8F1',
        textDark: '#072A21',
      },
      {
        id: 'midnight-sapphire',
        name: 'Sapphire & Antique Gold',
        primary: '#17325C',
        accent: '#C8A253',
        parchment: '#F8F5EE',
        textDark: '#0C1A32',
      },
      {
        id: 'royal-wine',
        name: 'Royal Wine & Pearl',
        primary: '#512D38',
        accent: '#B69A70',
        parchment: '#FAF7F2',
        textDark: '#261017',
      },
    ],
    fonts: {
      display: "'Playfair Display', serif",
      body: "'Cormorant Garamond', serif",
      hindi: 'var(--font-hindi), "Noto Serif Devanagari", serif',
    },
    motion: {
      smoothScroll: true,
      depthTilt: true,
      // The page draws its own lanterns and petals.
      ambientParticles: false,
      particleTint: '#D4AF37',
    },
    chapters: [
      { id: 'section-cover', label: 'Cover', labelHi: 'मुख्य पृष्ठ' },
      { id: 'section-invitation', label: 'Invite', labelHi: 'निमंत्रण' },
      { id: 'section-gallery', label: 'Story', labelHi: 'स्मृतियाँ' },
      { id: 'section-haldi-sangeet', label: 'Events', labelHi: 'समारोह' },
      { id: 'section-venue', label: 'Venue', labelHi: 'स्थान' },
      { id: 'section-rsvp', label: 'RSVP', labelHi: 'उत्तर' },
    ],
    assets: {
      doorLeft: '/templates/mor-pankh/palace/cover.webp',
      doorRight: '/templates/mor-pankh/palace/cover-landscape.webp',
      heroMandap: '/templates/mor-pankh/palace/thumb-01.webp',
      courtyardFountain: '/templates/mor-pankh/palace/thumb-08.webp',
      rsvpBackdrop: '/templates/mor-pankh/palace/thumb-11.webp',
      ceremonies: {
        haldi: '/templates/mor-pankh/palace/thumb-06.webp',
        mehendi: '/templates/mor-pankh/palace/thumb-06.webp',
        baraat: '/templates/mor-pankh/palace/thumb-07.webp',
        vivaah: '/templates/mor-pankh/palace/thumb-07.webp',
        sangeet: '/templates/mor-pankh/palace/thumb-06.webp',
        reception: '/templates/mor-pankh/palace/thumb-07.webp',
      },
    },
  },
  'rajwada-sandhya': {
    id: 'rajwada-sandhya',
    name: 'Rajwada Sandhya',
    badge: 'Royal Palace',
    colors: {
      primary: '#5A0E24',
      accent: '#D4AF37',
      parchment: '#F7EEDB',
      textDark: '#3B1810',
    },
    colorVariants: [
      {
        id: 'maroon-gold',
        name: 'Maroon & Rajwada Gold',
        primary: '#5A0E24',
        accent: '#D4AF37',
        parchment: '#F7EEDB',
        textDark: '#3B1810',
      },
      {
        id: 'sindoor-ivory',
        name: 'Sindoor & Palace Ivory',
        primary: '#7A1E14',
        accent: '#D4AF37',
        parchment: '#FAF3E4',
        textDark: '#3B110A',
      },
      {
        id: 'velvet-plum',
        name: 'Velvet Plum & Gold',
        primary: '#4A1840',
        accent: '#C8A253',
        parchment: '#F9F3EE',
        textDark: '#270A21',
      },
      {
        id: 'jodhpur-indigo',
        name: 'Jodhpur Blue & Brass',
        primary: '#19345E',
        accent: '#D4AF37',
        parchment: '#F5EFE3',
        textDark: '#0D1C36',
      },
    ],
    fonts: {
      display: "'Cinzel Decorative', serif",
      body: "'Cormorant Garamond', serif",
      hindi: 'var(--font-hindi), "Noto Serif Devanagari", serif',
    },
    motion: {
      smoothScroll: true,
      depthTilt: true,
      ambientParticles: true,
      particleTint: '#D4AF37',
    },
    chapters: [
      { id: 'rajwada-hero', label: 'Palace', labelHi: 'महल' },
      { id: 'rajwada-families', label: 'Families', labelHi: 'परिवार' },
      { id: 'rajwada-date', label: 'Date', labelHi: 'तिथि' },
      { id: 'rajwada-ceremonies', label: 'Ceremonies', labelHi: 'समारोह' },
      { id: 'rajwada-rsvp', label: 'RSVP', labelHi: 'उत्तर' },
    ],
    assets: {
      doorLeft: '/templates/shahi-rajwada/door-left.webp',
      doorRight: '/templates/shahi-rajwada/door-right.webp',
      heroMandap: '/templates/shahi-rajwada/hero-mandap.webp',
      courtyardFountain: '/templates/shahi-rajwada/courtyard.webp',
      rsvpBackdrop: '/templates/shahi-rajwada/rsvp-palace.webp',
      ceremonies: {
        haldi: '/templates/shahi-rajwada/card-haldi.webp',
        mehendi: '/templates/shahi-rajwada/card-mehendi.webp',
        baraat: '/templates/shahi-rajwada/card-baraat.webp',
        vivaah: '/templates/shahi-rajwada/card-vivaah.webp',
        sangeet: '/templates/shahi-rajwada/card-sangeet.webp',
        reception: '/templates/shahi-rajwada/card-reception.webp',
      },
    },
  },
  gulbahaar: {
    id: 'gulbahaar',
    name: 'Gulbahaar',
    badge: 'Palace Rose Garden',
    colors: {
      primary: '#D11A66',
      accent: '#F3CF83',
      parchment: '#FFF8F0',
      textDark: '#6B0F3C',
    },
    colorVariants: [
      {
        id: 'rose-gold',
        name: 'Rose & Sunset Gold',
        primary: '#D11A66',
        accent: '#F3CF83',
        parchment: '#FFF8F0',
        textDark: '#6B0F3C',
      },
    ],
    fonts: {
      display: "'Rozha One', serif",
      body: "'Laila', serif",
      hindi: "'Laila', serif",
    },
    // The page brings its own petals and movement, so the shared ones stay off.
    motion: {
      smoothScroll: false,
      depthTilt: false,
      ambientParticles: false,
      particleTint: '#F3CF83',
    },
    assets: {
      doorLeft: '/templates/gulbahaar/dp-l.webp',
      doorRight: '/templates/gulbahaar/dp-r.webp',
      heroMandap: '/templates/gulbahaar/pal-l.webp',
      courtyardFountain: '/templates/gulbahaar/fount.webp',
      rsvpBackdrop: '/templates/gulbahaar/ter-l.webp',
      ceremonies: {
        haldi: '/templates/gulbahaar/haldi.webp',
        mehendi: '/templates/gulbahaar/mehendi.webp',
        baraat: '/templates/gulbahaar/vivaah.webp',
        vivaah: '/templates/gulbahaar/vivaah.webp',
        sangeet: '/templates/gulbahaar/sangeet.webp',
        reception: '/templates/gulbahaar/reception.webp',
      },
    },
  },
  lifafa: {
    id: 'lifafa',
    name: 'Lifafa',
    badge: 'Wax-Sealed Envelope',
    colors: {
      primary: '#7A1024',
      accent: '#D9B25F',
      parchment: '#F6EAD6',
      textDark: '#4B0B1C',
    },
    colorVariants: [
      {
        id: 'wine-gold',
        name: 'Wine & Antique Gold',
        primary: '#7A1024',
        accent: '#D9B25F',
        parchment: '#F6EAD6',
        textDark: '#4B0B1C',
      },
    ],
    fonts: {
      display: "'Lifafa Marcellus', serif",
      body: "'Cormorant Garamond', serif",
      hindi: "'Lifafa Tiro', serif",
    },
    // The page brings its own petals and movement, so the shared ones stay off.
    motion: {
      smoothScroll: false,
      depthTilt: false,
      ambientParticles: false,
      particleTint: '#D9B25F',
    },
    assets: {
      doorLeft: '/templates/lifafa/emboss.webp',
      doorRight: '/templates/lifafa/emboss.webp',
      heroMandap: '/templates/lifafa/mandap.webp',
      courtyardFountain: '/templates/lifafa/lake.webp',
      rsvpBackdrop: '/templates/lifafa/letter.webp',
      ceremonies: {
        haldi: '/templates/lifafa/c-haldi.webp',
        mehendi: '/templates/lifafa/c-mehendi.webp',
        baraat: '/templates/lifafa/c-phere.webp',
        vivaah: '/templates/lifafa/c-phere.webp',
        sangeet: '/templates/lifafa/c-sangeet.webp',
        reception: '/templates/lifafa/c-reception.webp',
      },
    },
  },
};

export function getTemplateTheme(slug?: string | null): TemplateTheme {
  const canonical = resolveTemplateSlug(slug);
  const base = TEMPLATES[canonical] || TEMPLATES['mor-pankh'];
  return {
    ...base,
    motion: {
      ...DEFAULT_TEMPLATE_MOTION,
      ...(base.motion || {}),
    },
  };
}

export default TEMPLATES;

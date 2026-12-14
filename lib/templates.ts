export interface TemplateChapter {
  id: string;
  label: string;
}

export interface TemplateMotionProfile {
  smoothScroll: boolean;
  depthTilt: boolean;
  ambientParticles: boolean;
  particleTint: string;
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
  particleTint: "#D4AF37",
};

export const TEMPLATES: Record<string, TemplateTheme> = {
  "mor-pankh": {
    id: "mor-pankh",
    name: "Mor Pankh",
    badge: "№ 01 · Signature",
    colors: {
      primary: "#0E4D4F",      // Peacock Teal
      accent: "#C8A253",       // Antique Gold
      parchment: "#FAF7F2",    // Warm Ivory
      textDark: "#082D2E",
    },
    fonts: {
      display: "'Playfair Display', serif",
      body: "'Cormorant Garamond', serif",
      hindi: "'Noto Serif Devanagari', serif",
    },
    motion: {
      smoothScroll: true,
      depthTilt: true,
      ambientParticles: true,
      particleTint: "#D4AF37",
    },
    chapters: [
      { id: "section-cover", label: "Cover" },
      { id: "section-invitation", label: "Invite" },
      { id: "section-gallery", label: "Story" },
      { id: "section-haldi-sangeet", label: "Events" },
      { id: "section-venue", label: "Venue" },
      { id: "section-rsvp", label: "RSVP" },
    ],
    assets: {
      doorLeft: "/templates/mor-pankh/cover.webp",
      doorRight: "/templates/mor-pankh/cover-landscape.webp",
      heroMandap: "/templates/mor-pankh/page-01.webp",
      courtyardFountain: "/templates/mor-pankh/page-08.webp",
      rsvpBackdrop: "/templates/mor-pankh/page-11.webp",
      ceremonies: {
        haldi: "/templates/mor-pankh/page-06.webp",
        mehendi: "/templates/mor-pankh/page-06.webp",
        baraat: "/templates/mor-pankh/page-07.webp",
        vivaah: "/templates/mor-pankh/page-07.webp",
        sangeet: "/templates/mor-pankh/page-06.webp",
        reception: "/templates/mor-pankh/page-07.webp",
      },
    },
  },
  "shahi-rajwada": {
    id: "shahi-rajwada",
    name: "Shahi Rajwada",
    badge: "Royal Palace",
    colors: {
      primary: "#5A0E24",      // Royal Maroon (scrolls, date badges, ceremony section bg)
      accent: "#D4AF37",       // Rajwada Gold (borders, headings, scroll rollers)
      parchment: "#F7EEDB",    // Warm Ivory/Parchment (page canvas & cards)
      textDark: "#3B1810",
    },
    fonts: {
      display: "'Cinzel Decorative', serif",
      body: "'Cormorant Garamond', serif",
      hindi: "'Noto Serif Devanagari', serif",
    },
    motion: {
      smoothScroll: true,
      depthTilt: true,
      ambientParticles: true,
      particleTint: "#D4AF37",
    },
    chapters: [
      { id: "rajwada-hero", label: "Palace" },
      { id: "rajwada-families", label: "Families" },
      { id: "rajwada-date", label: "Date" },
      { id: "rajwada-ceremonies", label: "Ceremonies" },
      { id: "rajwada-rsvp", label: "RSVP" },
    ],
    assets: {
      doorLeft: "/templates/shahi-rajwada/door-left.webp",
      doorRight: "/templates/shahi-rajwada/door-right.webp",
      heroMandap: "/templates/shahi-rajwada/hero-mandap.webp",
      courtyardFountain: "/templates/shahi-rajwada/courtyard.webp",
      rsvpBackdrop: "/templates/shahi-rajwada/rsvp-palace.webp",
      ceremonies: {
        haldi: "/templates/shahi-rajwada/card-haldi.webp",
        mehendi: "/templates/shahi-rajwada/card-mehendi.webp",
        baraat: "/templates/shahi-rajwada/card-baraat.webp",
        vivaah: "/templates/shahi-rajwada/card-vivaah.webp",
        sangeet: "/templates/shahi-rajwada/card-sangeet.webp",
        reception: "/templates/shahi-rajwada/card-reception.webp",
      },
    },
  },
};

export function getTemplateTheme(slug?: string): TemplateTheme {
  if (slug && TEMPLATES[slug]) {
    return {
      ...TEMPLATES[slug],
      motion: {
        ...DEFAULT_TEMPLATE_MOTION,
        ...(TEMPLATES[slug].motion || {}),
      },
    };
  }
  return TEMPLATES["mor-pankh"];
}

export default TEMPLATES;

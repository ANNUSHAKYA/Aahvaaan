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

export const TEMPLATES: Record<string, TemplateTheme> = {
  "mor-pankh": {
    id: "mor-pankh",
    name: "Mor Pankh",
    badge: "№ 01 · Signature",
    colors: {
      primary: "#0E4D4F",      // Peacock Teal
      accent: "#B69A70",       // Antique Gold
      parchment: "#FAF7F2",    // Warm Ivory
      textDark: "#082D2E",
    },
    fonts: {
      display: "'Playfair Display', serif",
      body: "'Cormorant Garamond', serif",
      hindi: "'Noto Serif Devanagari', serif",
    },
    assets: {
      doorLeft: "/templates/mor-pankh/arch-left.webp",
      doorRight: "/templates/mor-pankh/arch-right.webp",
      heroMandap: "/templates/mor-pankh/hero-scene.webp",
      courtyardFountain: "/templates/mor-pankh/courtyard.webp",
      rsvpBackdrop: "/templates/mor-pankh/rsvp-bg.webp",
      ceremonies: {
        haldi: "/templates/mor-pankh/card-haldi.webp",
        mehendi: "/templates/mor-pankh/card-mehendi.webp",
        baraat: "/templates/mor-pankh/card-baraat.webp",
        vivaah: "/templates/mor-pankh/card-vivaah.webp",
        sangeet: "/templates/mor-pankh/card-sangeet.webp",
        reception: "/templates/mor-pankh/card-reception.webp",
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

export default TEMPLATES;

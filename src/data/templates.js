import siteConfig, { getMinPlanPrice, getMinPlanPriceDisplay } from '../../lib/siteConfig';
import { TEMPLATES } from '@/lib/templates';
import { formatCeremonyDate } from '@/lib/dates';

const startingPrice = getMinPlanPrice();
const startingPriceLabel = `From ${getMinPlanPriceDisplay()}`;

const templates = [
  {
    id: 'mor-pankh',
    alias: 'mor-pankh',
    aliases: [
      'mor-pankh',
      'rose-watercolor',
      'rose-invitation',
      'champagne-and-rose',
      'lotus-lagoon',
      'lotus-royale',
      'blush-and-lavender',
    ],
    name: 'Mor Pankh',
    subtitle: 'A royal invitation',
    collection: 'The Royal Collection',
    number: '№ 01',
    category: 'Royal Heritage',
    styleTags: ['Royal', 'Regional'],
    startingPrice,
    priceDisplay: startingPriceLabel,
    shortDescription: 'A royal peacock-inspired Indian wedding invitation.',
    description:
      'Mor Pankh · № 01 opens on a dark lake. Your guest lights the first lamp, a golden palace wakes up, and they walk down the aisle to its door. Inside are your date, families, photos, a living scene for each celebration, venue map and live RSVP.',
    designDirection:
      'Deep peacock teal (#0E4D4F), antique gold (#C8A253), warm ivory (#FAF7F2), painted peacocks and lotuses, marigold garlands, and Hindi blessings.',
    image: '/templates/mor-pankh/palace/cover-landscape.webp',
    portraitCover: '/templates/mor-pankh/palace/cover.webp',
    featured: true,
    colorVariants: TEMPLATES['mor-pankh'].colorVariants,
    palette: {
      peacockTeal: '#0E4D4F',
      deepTeal: '#082D2E',
      emeraldTeal: '#235B54',
      antiqueGold: '#C8A253',
      paleGold: '#E3D3AE',
      parchmentIvory: '#FAF7F2',
    },
    colors: [
      { name: 'Peacock Teal', hex: '#0E4D4F' },
      { name: 'Deep Emerald', hex: '#082D2E' },
      { name: 'Antique Gold', hex: '#C8A253' },
      { name: 'Pale Gold', hex: '#E3D3AE' },
      { name: 'Warm Ivory', hex: '#FAF7F2' },
    ],
    themeStyles: {
      bgPrimary: '#FAF7F2',
      bgSecondary: '#082D2E',
      textPrimary: '#082D2E',
      textSecondary: '#65575A',
      accentPrimary: '#C8A253',
      accentSecondary: '#0E4D4F',
      cardBg: '#FFFFFF',
    },
    features: [
      'Moonlit Palace Opening Lit by Your Guest’s First Lamp',
      'Bilingual English & Hindi (EN | हिं) Switch',
      'Groom & Bride Family Portrait Medallions',
      'Scratch-to-Reveal Wedding Date with Countdown',
      'Turning Photo Ring in Gold Arches',
      'A Playful Scene for Haldi, Mehendi, Sangeet, Vivaah & Reception',
      'Venue Google Maps Directions, Travel & Stay Details',
      'Per-Event RSVP that Releases a Lantern & Calendar (.ics)',
    ],
    get sampleData() {
      return this.defaultData;
    },
    defaultData: {
      groom: 'Kabir',
      groomFullName: 'Chi. Kabir Sharma',
      groomParents: 'Mrs. Sunita & Mr. Rajesh Sharma',
      groomGrandparents: 'Late Smt. Kamala Devi & Shri Harihar Sharma',
      bride: 'Ananya',
      brideFullName: 'Sau. Ka. Ananya Mehta',
      brideParents: 'Mrs. Kavita & Mr. Vikram Mehta',
      brideGrandparents: 'Smt. Meenakshi & Shri Devendra Mehta',
      weddingDate: '2027-02-14',
      location: 'Jaipur, Rajasthan',
      venue: 'Rajmahal Gardens, Jaipur (sample)',
      address: 'Bhawani Singh Road, Jaipur, Rajasthan 302005',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Jaipur+Rajasthan',
      musicTrack: '/templates/mor-pankh/media/music.mp3',
      coupleStory:
        'Your presence will make our special day even more memorable. Come share the warmth, blessings, and joyous beginning of our forever.',
      events: [
        {
          name: 'Haldi',
          name_hi: 'हल्दी समारोह',
          tagline: 'A SPLASH OF LOVE · A BRIGHTER TOMORROW',
          date: formatCeremonyDate('2027-02-12'),
          time: '10:30 AM IST',
          venue: 'Courtyard Lawns, Rajmahal Gardens, Jaipur (sample)',
          mapUrl: 'https://www.google.com/maps/search/?api=1&query=Jaipur+Rajasthan',
          dressCode: 'Marigold Yellow & Ivory Indian Wear',
          icon: '✨',
          description: 'Golden turmeric blessings, folk melodies, and joyful morning rituals.',
        },
        {
          name: 'Sangeet',
          name_hi: 'संगीत संध्या',
          tagline: 'MUSIC BRINGS US CLOSER',
          date: formatCeremonyDate('2027-02-13'),
          time: '7:00 PM IST',
          venue: 'Diwan-e-Khas Pavilion, Rajmahal Gardens, Jaipur (sample)',
          mapUrl: 'https://www.google.com/maps/search/?api=1&query=Jaipur+Rajasthan',
          dressCode: 'Royal Jewel-Toned Indo-Western',
          icon: '🎶',
          description: 'An enchanted evening of dance performances, dholak beats, and celebration.',
        },
        {
          name: 'Vivaah / Phere',
          name_hi: 'शुभ विवाह एवं फेरे',
          tagline: 'TWO SOULS · SEVEN PROMISES · A LIFETIME TOGETHER',
          date: formatCeremonyDate('2027-02-14'),
          time: '4:30 PM IST (Baraat) · 7:15 PM (Phere)',
          venue: 'Suryavanshi Mandap, Rajmahal Gardens, Jaipur (sample)',
          mapUrl: 'https://www.google.com/maps/search/?api=1&query=Jaipur+Rajasthan',
          dressCode: 'Traditional Heritage Attire',
          icon: '🔥',
          description: 'Sacred Vedic chants around the holy fire as two families become one.',
        },
        {
          name: 'Reception',
          name_hi: 'स्वागत प्रीतिभोज',
          tagline: 'GOOD FOOD · GREAT COMPANY · NEW BEGINNINGS',
          date: formatCeremonyDate('2027-02-15'),
          time: '8:00 PM IST',
          venue: 'Grand Pavilion, Rajmahal Gardens, Jaipur (sample)',
          mapUrl: 'https://www.google.com/maps/search/?api=1&query=Jaipur+Rajasthan',
          dressCode: 'Regal Evening Formals & Silk Sarees',
          icon: '🥂',
          description: 'Candlelit dinner, toasts, and celebratory music under palace chandeliers.',
        },
      ],
      gallery: [],
    },
  },
  {
    id: 'rajwada-sandhya',
    alias: 'rajwada-sandhya',
    aliases: [
      'rajwada-sandhya',
      'shahi-rajwada',
      'royal-maroon-and-gold',
      'maharaja-royal',
      'shahi-patra',
    ],
    name: 'Rajwada Sandhya',
    subtitle: 'Palace courtyard royal invitation',
    collection: 'The Royal Collection',
    number: '№ 02',
    category: 'Royal Heritage',
    styleTags: ['Royal', 'Regional'],
    badge: 'Royal Palace',
    isActive: true,
    startingPrice,
    priceDisplay: startingPriceLabel,
    shortDescription:
      'Carved jharokha windows frame a moonlit palace courtyard in a maroon-gold palette crafted for royal ceremonies.',
    description:
      'Carved jharokha windows frame a moonlit palace courtyard in a maroon-gold palette crafted for multi-day ceremonies.',
    designDirection:
      'Royal Maroon (#5A0E24), Rajwada Gold (#D4AF37), warm parchment, palace courtyard gate opening, jharokha frames, and bilingual Hindi blessings.',
    image: '/templates/shahi-rajwada/hero-mandap.webp',
    featured: true,
    colorVariants: TEMPLATES['rajwada-sandhya'].colorVariants,
    colors: [
      { name: 'Royal Maroon', hex: '#5A0E24' },
      { name: 'Rajwada Gold', hex: '#D4AF37' },
      { name: 'Warm Parchment', hex: '#F7EEDB' },
      { name: 'Mahogany Dark', hex: '#3B1810' },
    ],
    themeColors: {
      primary: '#5A0E24',
      accent: '#D4AF37',
      parchment: '#F7EEDB',
      textDark: '#3B1810',
    },
    fonts: TEMPLATES['rajwada-sandhya'].fonts,
    assets: TEMPLATES['rajwada-sandhya'].assets,
    palette: {
      royalMaroon: '#5A0E24',
      rajwadaGold: '#D4AF37',
      warmIvory: '#F7EEDB',
      textDark: '#3B1810',
    },
    features: [
      'Carved Palace Gate Reveal with Shehnai Music',
      'Bilingual English & Hindi (EN | हिं) Toggle',
      'Hanging Jharokha Family Blessing Cards',
      'Horizontal Lantern Timeline for Every Ceremony',
      'Add to Calendar (.ics & Google Calendar)',
      'Get Directions (Google Maps Navigation)',
      'Integrated Guest RSVP & Wishes Form',
    ],
    get sampleData() {
      return this.defaultData;
    },
    defaultData: {
      groom: 'Kabir',
      groomParents: 'Mrs. Sunita & Mr. Rajesh Sharma',
      bride: 'Ananya',
      brideParents: 'Mrs. Kavita & Mr. Vikram Mehta',
      weddingDate: '2027-02-14',
      location: 'Jaipur, Rajasthan',
      venue: 'Rajmahal Gardens, Jaipur (sample)',
      address: 'Bhawani Singh Road, Jaipur, Rajasthan 302005',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Jaipur+Rajasthan',
      musicTrack: '/templates/mor-pankh/media/music.mp3',
      events: [
        {
          name: 'Haldi',
          name_hi: 'हल्दी',
          chapter: '01',
          tagline: 'A little sunshine, fragrant turmeric, and flower showers',
          date: formatCeremonyDate('2027-02-12'),
          time: '10:30 AM IST',
          venue: 'The Marigold Courtyard, Rajmahal Gardens (sample)',
          icon: '✨',
        },
        {
          name: 'Sangeet',
          name_hi: 'संगीत',
          chapter: '02',
          tagline: 'An evening of family dance performances & folk melodies',
          date: formatCeremonyDate('2027-02-13'),
          time: '7:00 PM IST',
          venue: 'The Palace Courtyard, Rajmahal Gardens (sample)',
          icon: '🎶',
        },
        {
          name: 'Vivaah & Pheras',
          name_hi: 'विवाह एवं फेरे',
          chapter: '03',
          tagline: 'Seven sacred promises under Vedic chants at dusk',
          date: formatCeremonyDate('2027-02-14'),
          time: '7:15 PM IST',
          venue: 'The Royal Mandap, Rajmahal Gardens (sample)',
          icon: '🔥',
        },
      ],
    },
  },
  {
    id: 'gulbahaar',
    alias: 'gulbahaar',
    aliases: ['gulbahaar'],
    name: 'Gulbahaar',
    subtitle: 'A palace rose garden invitation',
    collection: 'The Royal Collection',
    number: '№ 03',
    category: 'Floral Palace',
    styleTags: ['Floral', 'Royal'],
    badge: 'New',
    startingPrice,
    priceDisplay: startingPriceLabel,
    shortDescription: 'Carved doors open onto a palace rose garden at sunset.',
    description:
      'Your guest opens carved palace doors and walks into a rose garden at sunset. A framed family card hangs from a jharokha window, rose petals reveal the wedding date, a coin in the fountain brings a wish, and a lantern timeline marks each ceremony.',
    designDirection:
      'Rani pink (#D11A66), deep wine (#6B0F3C), sunset gold (#F3CF83) and warm cream (#FFF8F0), with realistic palace, lake and garden scenes, bougainvillea and Hindi blessings.',
    image: '/templates/gulbahaar/cover-landscape.webp',
    portraitCover: '/templates/gulbahaar/cover.webp',
    featured: true,
    colorVariants: TEMPLATES.gulbahaar.colorVariants,
    colors: [
      { name: 'Rani Pink', hex: '#D11A66' },
      { name: 'Deep Wine', hex: '#6B0F3C' },
      { name: 'Sunset Gold', hex: '#F3CF83' },
      { name: 'Warm Cream', hex: '#FFF8F0' },
    ],
    themeColors: TEMPLATES.gulbahaar.colors,
    fonts: TEMPLATES.gulbahaar.fonts,
    assets: TEMPLATES.gulbahaar.assets,
    palette: {
      raniPink: '#D11A66',
      deepWine: '#6B0F3C',
      sunsetGold: '#F3CF83',
      warmCream: '#FFF8F0',
    },
    features: [
      'Carved Palace Doors that Open onto a Rose Garden',
      'Bilingual English & Hindi Switch',
      'Hanging Jharokha Frame with Both Families',
      'Rose-Petal Date Reveal & Live Countdown',
      'Coin-Toss Fountain with a Wish for the Couple',
      'A Carved Window for Every Celebration',
      'Seven Lamps, Seven Vows & a Flower Swing',
      'Per-Event RSVP, Google Maps & Calendar (.ics)',
    ],
    get sampleData() {
      return this.defaultData;
    },
    // The template brings its own sample events, photos, venue and music.
    defaultData: {
      bride: 'Ananya',
      groom: 'Kabir',
      weddingDate: '2027-02-28',
      gallery: [],
    },
  },
  {
    id: 'lifafa',
    alias: 'lifafa',
    aliases: ['lifafa'],
    name: 'Lifafa',
    subtitle: 'A wax-sealed envelope invitation',
    collection: 'The Royal Collection',
    number: '№ 04',
    category: 'Royal Stationery',
    styleTags: ['Royal'],
    badge: 'New',
    startingPrice,
    priceDisplay: startingPriceLabel,
    shortDescription: 'A wine envelope with a gold ribbon and a wax seal opens onto your mandap.',
    description:
      'Your guest breaks the wax seal on an embossed wine envelope and finds your mandap inside. They untie a satin bow to see the date, swipe through a stack of painted cards for each celebration, watch evening fall on a lakeside palace, and seal their reply in an envelope of its own.',
    designDirection:
      'Deep wine (#4B0B1C), antique gold (#D9B25F) and warm ivory paper (#F6EAD6), with torn paper edges, gold foil initials, a swaying marigold toran and Hindi blessings.',
    image: '/templates/lifafa/cover-landscape.webp',
    portraitCover: '/templates/lifafa/cover.webp',
    featured: true,
    colorVariants: TEMPLATES.lifafa.colorVariants,
    colors: [
      { name: 'Deep Wine', hex: '#4B0B1C' },
      { name: 'Seal Red', hex: '#7A1024' },
      { name: 'Antique Gold', hex: '#D9B25F' },
      { name: 'Ivory Paper', hex: '#F6EAD6' },
    ],
    themeColors: TEMPLATES.lifafa.colors,
    fonts: TEMPLATES.lifafa.fonts,
    assets: TEMPLATES.lifafa.assets,
    palette: {
      deepWine: '#4B0B1C',
      sealRed: '#7A1024',
      antiqueGold: '#D9B25F',
      ivoryPaper: '#F6EAD6',
    },
    features: [
      'Embossed Envelope with Your Initials on the Wax Seal',
      'Bilingual English & Hindi Switch',
      'Save-the-Date Card Tied with a Satin Bow & Live Countdown',
      'Both Families in Hand-Drawn Arches',
      'Swipeable Painted Card for Every Celebration',
      'Dress Code with the Colours for Each Day',
      'Lakeside Palace Where the Lamps Come on at Dusk',
      'Per-Event RSVP Sealed in an Envelope, with a Blessing for the Couple',
    ],
    get sampleData() {
      return this.defaultData;
    },
    // The template brings its own sample events, photos, venue and music.
    defaultData: {
      bride: 'Naina',
      groom: 'Veer',
      weddingDate: '2028-01-22',
      gallery: [],
    },
  },
];

export { TEMPLATES, TEMPLATE_ALIASES, resolveTemplateSlug } from '@/lib/templates';

export const TEMPLATE_STYLE_FILTERS = ['All', 'Royal', 'Floral', 'Minimal', 'Regional'];

export const collections = ['All Collections', 'The Royal Collection'];

export function getTemplateById(id) {
  if (!id) return templates[0];
  return (
    templates.find(
      (t) => t.id === id || t.alias === id || t.aliases?.includes(id)
    ) || templates[0]
  );
}

export default templates;

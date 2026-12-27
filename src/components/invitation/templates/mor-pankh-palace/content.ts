/**
 * Turns the invitation record into exactly what the Mor Pankh page shows.
 *
 * Two rules:
 * 1. A published invitation never shows made-up facts. A detail the host left
 *    empty is hidden. Sample details are used only when `sample` is true
 *    (dashboard preview, catalogue preview and demo).
 * 2. Everything here is pure and gives the same output on server and client.
 */

export const ART = '/templates/mor-pankh/palace';

export type SceneKind = 'haldi' | 'mehendi' | 'sangeet' | 'baraat' | 'vivaah' | 'reception' | 'puja' | 'other';

export interface Bilingual {
  en: string;
  hi: string;
}

export interface Ceremony {
  key: string;
  kind: SceneKind;
  name: Bilingual;
  tagline: Bilingual;
  note: string;
  day: Bilingual;
  time: string;
  venue: string;
  mapsUrl: string;
  dress: string;
  swatches: string[];
  action: Bilingual;
}

export interface Person {
  name: Bilingual;
  fullName: string;
  parents: string;
  grandparents: string;
  photo: string;
}

export interface PalaceContent {
  sample: boolean;
  groom: Person;
  bride: Person;
  hashtag: string;
  date: DateParts | null;
  venue: { name: Bilingual; short: Bilingual; place: string; address: string; mapsUrl: string; photo: string };
  shloka: string;
  invite: Bilingual;
  ceremonies: Ceremony[];
  photos: Array<{ src: string; caption: Bilingual }>;
  travel: Bilingual | null;
  stay: Bilingual | null;
  families: Array<{ name: string; relation: string }>;
  note: Bilingual[];
  storySubtitle: string;
  beforeYouComeHeading: Bilingual;
  closingHeading: Bilingual;
  rsvpDeadline: string;
  instagramUrl: string;
  phone: string;
  hostedBy: string;
  calendar: { ics: string; google: string } | null;
}

export interface DateParts {
  day: number;
  month: number;
  year: number;
  weekday: number;
}

type Raw = Record<string, any>;

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const MONTHS_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAYS_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

export const monthName = (d: DateParts): Bilingual => ({ en: MONTHS[d.month - 1], hi: MONTHS_HI[d.month - 1] });
export const weekdayName = (d: DateParts): Bilingual => ({ en: DAYS[d.weekday], hi: DAYS_HI[d.weekday] });
export const pad2 = (n: number) => String(n).padStart(2, '0');

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const same = (value: string): Bilingual => ({ en: value, hi: value });
const httpUrl = (value: unknown): string => (/^https?:\/\//i.test(text(value)) ? text(value) : '');

/** Reads "2027-02-14" and "Sunday, 14 February 2027". Returns null for anything else. */
export function parseDate(value: unknown): DateParts | null {
  const raw = text(value);
  let year = 0;
  let month = 0;
  let day = 0;
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const words = raw.match(/(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,})\.?,?\s+(\d{4})/);
  if (iso) {
    [year, month, day] = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
  } else if (words) {
    const index = MONTHS.findIndex((m) => m.toLowerCase().startsWith(words[2].slice(0, 3).toLowerCase()));
    [year, month, day] = [Number(words[3]), index + 1, Number(words[1])];
  }
  if (!year || month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { day, month, year, weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay() };
}

/** The dashboard stores times as "19:00"; samples use free text such as "7:00 PM". */
export function formatTime(value: unknown): string {
  const raw = text(value);
  const clock = raw.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!clock) return raw;
  const hour = Number(clock[1]);
  return `${hour % 12 || 12}:${clock[2]} ${hour < 12 ? 'am' : 'pm'}`;
}

/** "A SPLASH OF LOVE · A BRIGHTER TOMORROW" reads badly in a script face. */
function softenCaps(value: string): string {
  if (!value || value !== value.toUpperCase() || value === value.toLowerCase()) return value;
  const joined = value.toLowerCase().replace(/\s*·\s*/g, ', ');
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}

const KIND_WORDS: Array<[SceneKind, RegExp]> = [
  ['haldi', /haldi|pithi|mayian|ubtan|vatna|gaye holud/],
  ['mehendi', /mehe?ndi|mehn?di|henna/],
  ['reception', /reception|dinner|walima|lunch|feast/],
  ['baraat', /baraat|barat|milni|ghodi|sehra/],
  ['vivaah', /viva+h|phere|phera|wedding|shaadi|shadi|lagan|nikah|anand karaj|muhurt|varmala|jaimala|kanyadaan|marriage/],
  ['sangeet', /sangeet|garba|dandiya|cocktail|dance|ladies|music|party/],
  ['puja', /puja|pooja|ganesh|roka|tilak|sagai|engagement|ring|havan|mandap|griha|katha|chooda|mameru|vidaa?i/],
];

/** "Vivaah and Baraat" is a wedding, so the name is checked for vivaah words first. */
export function sceneKind(name: string): SceneKind {
  const lower = name.toLowerCase();
  if (KIND_WORDS[4][1].test(lower) && !/reception/.test(lower)) return 'vivaah';
  return KIND_WORDS.find(([, words]) => words.test(lower))?.[0] || 'other';
}

const KIND_COPY: Record<SceneKind, { tagline: Bilingual; action: Bilingual }> = {
  haldi: {
    tagline: { en: 'A splash of love, a brighter tomorrow', hi: 'प्रेम का रंग, उजला कल' },
    action: { en: 'Throw some haldi', hi: 'हल्दी लगाइए' },
  },
  mehendi: {
    tagline: { en: 'Love, drawn one petal at a time', hi: 'हथेली पर रची प्रेम की कहानी' },
    action: { en: 'Draw the mehendi', hi: 'मेहंदी रचाइए' },
  },
  sangeet: {
    tagline: { en: 'Music brings us closer', hi: 'संगीत जो हमें क़रीब लाए' },
    action: { en: 'Play the dhol', hi: 'ढोल बजाइए' },
  },
  baraat: {
    tagline: { en: 'Dance with us all the way', hi: 'नाचते गाते चलिए हमारे साथ' },
    action: { en: 'Start the baraat', hi: 'बारात चलाइए' },
  },
  vivaah: {
    tagline: { en: 'Two souls, seven promises', hi: 'दो मन, सात वचन' },
    action: { en: 'Light the seven lamps', hi: 'सात दीप जलाइए' },
  },
  reception: {
    tagline: { en: 'Good food, great company', hi: 'अच्छा भोजन, अपनों का साथ' },
    action: { en: 'Set off fireworks', hi: 'आतिशबाज़ी कीजिए' },
  },
  puja: {
    tagline: { en: 'With blessings, we begin', hi: 'आशीर्वाद के साथ शुभ आरंभ' },
    action: { en: 'Ring the temple bell', hi: 'मंदिर की घंटी बजाइए' },
  },
  other: {
    tagline: { en: 'Celebrate with us', hi: 'हमारे साथ मनाइए' },
    action: { en: 'Set off fireworks', hi: 'आतिशबाज़ी कीजिए' },
  },
};

const DRESS_COLOURS: Array<[RegExp, string[]]> = [
  [/jewel/, ['#a81d4c', '#5b2a86', '#0f7a70']],
  [/yellow|haldi/, ['#f7c93c']],
  [/marigold|orange|saffron/, ['#f0912b']],
  [/\bred\b|maroon|crimson/, ['#b8232f']],
  [/\bgold/, ['#d9a441']],
  [/green|mehe?ndi|emerald/, ['#2f7d4c']],
  [/pink|rose|blush/, ['#e58aa8']],
  [/purple|violet|lavender|plum/, ['#6b3a8f']],
  [/blue|navy|indigo/, ['#27498f']],
  [/teal|peacock/, ['#0b5a68']],
  [/ivory|cream|off.?white/, ['#f7eedb']],
  [/\bwhite/, ['#ffffff']],
  [/black/, ['#1d1b1e']],
];

const swatchesFor = (dress: string) =>
  DRESS_COLOURS.flatMap(([word, colours]) => (word.test(dress.toLowerCase()) ? colours : [])).slice(0, 3);

export function mapsUrlFor(...candidates: Array<{ url?: unknown; query?: string }>): string {
  for (const { url, query } of candidates) {
    if (httpUrl(url)) return httpUrl(url);
    if (query) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }
  return '';
}

const HINDI_NAMES: Record<string, string> = {
  haldi: 'हल्दी',
  mehendi: 'मेहंदी',
  mehndi: 'मेहंदी',
  sangeet: 'संगीत',
  baraat: 'बारात',
  barat: 'बारात',
  vivaah: 'विवाह',
  vivah: 'विवाह',
  wedding: 'विवाह',
  'vivaah / phere': 'विवाह और फेरे',
  phere: 'फेरे',
  reception: 'स्वागत समारोह',
  engagement: 'सगाई',
  sagai: 'सगाई',
  roka: 'रोका',
  tilak: 'तिलक',
  'ganesh puja': 'गणेश पूजा',
  cocktail: 'कॉकटेल',
};

/** Hindi for the usual ceremony names. A name we do not know stays as the host wrote it. */
export const hindiEventName = (name: string): string =>
  HINDI_NAMES[
    name
      .toLowerCase()
      .replace(/\s+(ceremony|night|function|party)$/, '')
      .trim()
  ] || name;

/** Cover space is limited, so a long "First Middle Last" shows the first name only. */
const coverName = (name: string) => (name.length > 14 && name.includes(' ') ? name.split(/\s+/)[0] : name);

const SAMPLE_DATE = '2027-02-14';

const SAMPLE_EVENTS: Raw[] = [
  {
    name: 'Haldi',
    name_hi: 'हल्दी',
    date: '2027-02-12',
    time: '10:30',
    venue: 'Courtyard Lawns',
    dressCode: 'Yellow or marigold',
  },
  { name: 'Sangeet', name_hi: 'संगीत', date: '2027-02-13', time: '19:00', venue: 'Pavilion Hall', dressCode: 'Jewel colours' },
  {
    name: 'Vivaah',
    name_hi: 'विवाह',
    date: '2027-02-14',
    time: '19:15',
    venue: 'The Mandap Garden',
    dressCode: 'Traditional red and gold',
  },
  {
    name: 'Reception',
    name_hi: 'स्वागत समारोह',
    date: '2027-02-15',
    time: '20:00',
    venue: 'Grand Ballroom',
    dressCode: 'Evening silks in teal and gold',
  },
];

export const SAMPLE_PHOTOS = [1, 2, 3, 4].map((n) => `${ART}/samples/story-${n}.webp`);

const CAPTIONS: Bilingual[] = [
  { en: 'Where it began', hi: 'जहाँ से शुरुआत हुई' },
  { en: 'Our adventures', hi: 'हमारे सफ़र' },
  { en: 'Forever starts here', hi: 'अब हमेशा साथ' },
  { en: 'A promise', hi: 'एक वचन' },
];

const DEFAULT_NOTE: Bilingual[] = [
  {
    en: 'As we begin this beautiful new chapter, we want to say how truly grateful we are for your love, support and presence in our lives.',
    hi: 'इस सुंदर नए अध्याय की शुरुआत में हम आपके प्रेम, सहयोग और साथ के लिए दिल से आभारी हैं।',
  },
  {
    en: 'Having you with us makes our celebration all the more special. Thank you for being a part of our story.',
    hi: 'आपका साथ हमारे उत्सव को और भी ख़ास बनाता है। हमारी कहानी का हिस्सा बनने के लिए धन्यवाद।',
  },
];

function buildCeremonies(content: Raw, sample: boolean, mainMapsUrl: string, mainVenue: string): Ceremony[] {
  const own = Array.isArray(content.events) ? content.events.filter((e: Raw) => text(e?.name)) : [];
  const source: Raw[] = own.length ? own : sample ? SAMPLE_EVENTS : [];
  return source.map((event, index) => {
    const name = text(event.name);
    const kind = sceneKind(name);
    const copy = KIND_COPY[kind];
    const date = parseDate(event.date) || parseDate(event.fullDate);
    const venue = text(event.venue);
    const dress = text(event.dressCode) || text(event.dress_code) || text(event.attire);
    const tagline = softenCaps(text(event.tagline));
    return {
      key: `${text(event.id) || name}-${index}`,
      kind,
      name: { en: name, hi: text(event.name_hi) || hindiEventName(name) },
      tagline: tagline && tagline.length <= 70 ? same(tagline) : copy.tagline,
      note: text(event.description) || text(event.note),
      day: date
        ? {
            en: `${DAYS[date.weekday]}, ${date.day} ${MONTHS[date.month - 1]}`,
            hi: `${DAYS_HI[date.weekday]}, ${date.day} ${MONTHS_HI[date.month - 1]}`,
          }
        : same(text(event.fullDate) || text(event.date)),
      time: formatTime(event.time),
      // "Courtyard Lawns, Rajmahal Gardens, Jaipur" needs only its first part once the main venue is known.
      venue: mainVenue && venue.endsWith(`, ${mainVenue}`) ? venue.slice(0, -mainVenue.length - 2) : venue,
      mapsUrl: mapsUrlFor({ url: event.maps_url }, { url: event.mapUrl }, { url: mainMapsUrl }, { query: venue }),
      dress,
      swatches: swatchesFor(dress),
      action: copy.action,
    };
  });
}

function buildCalendar(content: Raw, date: DateParts | null, title: string, place: string): PalaceContent['calendar'] {
  if (!date) return null;
  const day = `${date.year}${pad2(date.month)}${pad2(date.day)}`;
  const next = new Date(Date.UTC(date.year, date.month - 1, date.day + 1));
  const after = `${next.getUTCFullYear()}${pad2(next.getUTCMonth() + 1)}${pad2(next.getUTCDate())}`;
  const google = `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${day}/${after}`,
    location: place,
  })}`;
  const clean = (value: string) => value.replace(/[\r\n]+/g, ' ').replace(/([,;\\])/g, '\\$1');
  const ics = text(content.slug)
    ? `/api/ics/${encodeURIComponent(content.slug)}?event=wedding`
    : `data:text/calendar;charset=utf-8,${encodeURIComponent(
        [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//Aahvaaan//Mor Pankh//EN',
          'BEGIN:VEVENT',
          `UID:${day}-mor-pankh@aahvaaan`,
          `DTSTAMP:${day}T000000Z`,
          `DTSTART;VALUE=DATE:${day}`,
          `DTEND;VALUE=DATE:${after}`,
          `SUMMARY:${clean(title)}`,
          `LOCATION:${clean(place)}`,
          'END:VEVENT',
          'END:VCALENDAR',
        ].join('\r\n'),
      )}`;
  return { ics, google };
}

export function buildPalaceContent(content: Raw = {}, isPreview = false): PalaceContent {
  // Published invitations always carry their slug; previews and the demo do not.
  const sample = isPreview || !text(content.slug);
  const raw: Raw = content.morPankhDetails || content.details || {};
  const hindi: Raw = content.hindi || {};
  const pick = (key: string, fallback = '') => text(raw[key]) || text(content[key]) || (sample ? fallback : '');

  const groomName = text(content.groomName) || text(content.groom) || 'Kabir';
  const brideName = text(content.brideName) || text(content.bride) || 'Ananya';
  const groomHi = text(hindi.groom_name) || (sample && groomName === 'Kabir' ? 'कबीर' : groomName);
  const brideHi = text(hindi.bride_name) || (sample && brideName === 'Ananya' ? 'अनन्या' : brideName);

  // The live page passes a placeholder date when the host has not set one.
  const given = content.hasWeddingDate === false ? null : parseDate(content.weddingDate);
  const date = given || (sample ? parseDate(SAMPLE_DATE) : null);

  // "Wedding Venue" is the loader's stand-in for an empty venue, not something the host wrote.
  const givenVenue = text(content.venue) === 'Wedding Venue' ? '' : text(content.venue);
  const venueName = givenVenue || (sample ? 'Rajmahal Gardens, Jaipur (sample)' : '');
  const address = text(content.address) || (sample ? 'Bhawani Singh Road, Jaipur, Rajasthan' : '');
  const [venueHead, ...venueRest] = venueName.split(',');
  const venueHi = text(hindi.venue_name) || venueName;
  const mapsUrl = mapsUrlFor(
    { url: content.maps_url },
    { url: content.mapUrl },
    { query: [venueName, address].filter(Boolean).join(', ') },
  );

  const familyNote = text(content.familyNote);
  const photos: string[] = (
    Array.isArray(content.gallery) ? content.gallery : Array.isArray(content.photos) ? content.photos : []
  ).filter((p: unknown) => /^(https?:\/\/|\/|blob:|data:image\/)/.test(text(p)));
  const captions: string[] = Array.isArray(raw.galleryCaptions) ? raw.galleryCaptions.map(text) : [];
  const hashtag = pick('hashtag') || `#${coverName(groomName).replace(/\s+/g, '')}Weds${coverName(brideName).replace(/\s+/g, '')}`;
  const shownPhotos = photos.length ? photos : sample ? SAMPLE_PHOTOS : [];

  const byAir = text(raw.travelInfo?.byAir);
  const byTrain = text(raw.travelInfo?.byTrain);
  const byRoad = text(raw.travelInfo?.byRoad);
  const travel = [byAir, byTrain, byRoad].filter(Boolean).join(' · ');
  const stay = [text(raw.stayInfo?.recommended), text(raw.stayInfo?.other)].filter(Boolean).join(' · ');

  const families = (Array.isArray(raw.compliments) ? raw.compliments : [])
    .map((c: Raw) => ({ name: text(c?.familyName), relation: text(c?.relationship) }))
    .filter((c) => c.name);
  const personalNote = text(raw.personalNote);
  const instagram = pick('instagram')
    .replace(/^@/, '')
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
    .replace(/\/.*$/, '');

  return {
    sample,
    groom: {
      name: { en: coverName(groomName), hi: coverName(groomHi) },
      fullName: pick('groomFullName', `Chi. ${groomName} Sharma`) || groomName,
      parents: pick('groomParents', 'Mrs. Sunita and Mr. Rajesh Sharma'),
      grandparents: pick('groomGrandparents', 'Late Mrs. Kamala and Mr. Harihar Sharma'),
      photo: pick('groomPhoto', `${ART}/samples/groom.webp`),
    },
    bride: {
      name: { en: coverName(brideName), hi: coverName(brideHi) },
      fullName: pick('brideFullName', `Sau. Ka. ${brideName} Mehta`) || brideName,
      parents: pick('brideParents', 'Mrs. Kavita and Mr. Vikram Mehta'),
      grandparents: pick('brideGrandparents', 'Mrs. Meenakshi and Mr. Devendra Mehta'),
      photo: pick('bridePhoto', `${ART}/samples/bride.webp`),
    },
    hashtag: hashtag.startsWith('#') ? hashtag : `#${hashtag}`,
    date,
    venue: {
      name: { en: venueName, hi: venueHi },
      short: { en: venueHead.trim(), hi: venueHi.split(',')[0].trim() },
      place: venueRest.join(',').trim(),
      address,
      mapsUrl,
      photo: pick('venuePhoto'),
    },
    shloka: text(hindi.shloka) || '॥ आप सादर आमंत्रित हैं ॥',
    invite: {
      en:
        familyNote ||
        `With joyful hearts we invite you to the wedding of ${groomName} and ${brideName}. Your presence will make the day even more memorable.`,
      hi:
        text(hindi.family_note) ||
        familyNote ||
        `हर्ष और उल्लास के साथ हम आपको ${groomHi} और ${brideHi} के विवाह में बुलाते हैं। आपके आने से यह दिन और भी यादगार बनेगा।`,
    },
    ceremonies: buildCeremonies(content, sample, mapsUrl, venueName),
    photos: shownPhotos.map((src, i) => ({
      src,
      caption: captions[i] ? same(captions[i]) : CAPTIONS[i] || same(hashtag),
    })),
    travel: travel
      ? same(travel)
      : sample
        ? {
            en: 'Taxis run from Jaipur airport and Jaipur Junction. By road, Delhi is about five hours away.',
            hi: 'जयपुर हवाई अड्डे और जयपुर जंक्शन, दोनों से टैक्सी मिलती है। दिल्ली से सड़क का रास्ता लगभग पाँच घंटे का है।',
          }
        : null,
    stay: stay
      ? same(stay)
      : sample
        ? { en: 'Rooms are held nearby for our guests (sample).', hi: 'मेहमानों के लिए पास ही कमरे आरक्षित हैं (नमूना)।' }
        : null,
    families: families.length
      ? families
      : sample
        ? [
            { name: 'Sharma Family', relation: 'Groom’s family' },
            { name: 'Verma Family', relation: 'Groom’s uncles' },
            { name: 'Mehta Family', relation: 'Bride’s family' },
            { name: 'Gupta Family', relation: 'Bride’s uncles' },
          ]
        : [],
    note: personalNote ? personalNote.split(/\n{2,}/).map((p) => same(p.trim())) : DEFAULT_NOTE,
    storySubtitle: text(raw.storySubtitle),
    beforeYouComeHeading: (() => {
      const custom = text(raw.beforeYouComeHeading) || text(content.beforeYouComeHeading);
      const customHi = text(hindi.before_you_come_heading) || custom;
      return custom ? { en: custom, hi: customHi || custom } : { en: 'Before You Come', hi: 'आने से पहले' };
    })(),
    closingHeading: (() => {
      const custom = text(raw.closingHeading) || text(content.closingHeading);
      const customHi = text(hindi.closing_heading) || custom;
      return custom ? { en: custom, hi: customHi || custom } : { en: 'See you at the palace', hi: 'महल में मिलते हैं' };
    })(),
    rsvpDeadline: pick('rsvpDeadline', '31 January 2027'),
    instagramUrl: instagram ? `https://www.instagram.com/${encodeURIComponent(instagram)}` : '',
    phone: pick('contactNumber'),
    hostedBy: pick('hostedBy', 'Sharma and Mehta families').replace(/^the\s+/i, ''),
    calendar: buildCalendar(
      content,
      date,
      `${groomName} and ${brideName}: wedding`,
      [venueName, address].filter(Boolean).join(', '),
    ),
  };
}

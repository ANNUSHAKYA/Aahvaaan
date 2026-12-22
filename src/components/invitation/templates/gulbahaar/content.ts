/**
 * Turns the invitation record into exactly what the Gulbahaar page shows.
 *
 * Two rules:
 * 1. A published invitation never shows made-up facts. A detail the host left
 *    empty is hidden. Sample details are used only when `sample` is true
 *    (dashboard preview, catalogue preview and demo).
 * 2. Everything here is pure and gives the same output on server and client.
 */

export const ART = '/templates/gulbahaar';

export interface Bilingual {
  en: string;
  hi: string;
}

export interface DateParts {
  day: number;
  month: number;
  year: number;
  weekday: number;
}

export type CeremonyKind = 'ring' | 'mehendi' | 'haldi' | 'sangeet' | 'vivaah' | 'reception' | 'puja' | 'other';

export interface Ceremony {
  key: string;
  /** The name as the host wrote it. Replies are stored under this name. */
  id: string;
  kind: CeremonyKind;
  name: Bilingual;
  day: Bilingual;
  time: Bilingual;
  venue: string;
  note: string;
  mapsUrl: string;
  dress: string;
  swatches: string[];
}

export interface Person {
  name: Bilingual;
  fullName: Bilingual;
  parents: string;
  grandparents: string;
}

export interface GulbahaarContent {
  sample: boolean;
  bride: Person;
  groom: Person;
  guestName: string;
  shloka: string;
  invite: Bilingual;
  date: DateParts | null;
  /** Start of the wedding in milliseconds, or of the day when no exact time is known. */
  moment: number | null;
  calendar: { google: string; ics: string } | null;
  photos: Array<{ src: string; caption: Bilingual | null }>;
  ceremonies: Ceremony[];
  venue: { name: Bilingual; address: string; mapsUrl: string } | null;
  trip: Array<{ title: Bilingual; text: Bilingual }>;
  hashtag: string;
  rsvpDeadline: Bilingual | null;
  phone: string;
  personalNote: string;
  signOff: Bilingual;
  music: string;
}

type Raw = Record<string, any>;

const MONTHS = [
  ['January', 'जनवरी'],
  ['February', 'फ़रवरी'],
  ['March', 'मार्च'],
  ['April', 'अप्रैल'],
  ['May', 'मई'],
  ['June', 'जून'],
  ['July', 'जुलाई'],
  ['August', 'अगस्त'],
  ['September', 'सितंबर'],
  ['October', 'अक्टूबर'],
  ['November', 'नवंबर'],
  ['December', 'दिसंबर'],
];
const DAYS = [
  ['Sunday', 'रविवार'],
  ['Monday', 'सोमवार'],
  ['Tuesday', 'मंगलवार'],
  ['Wednesday', 'बुधवार'],
  ['Thursday', 'गुरुवार'],
  ['Friday', 'शुक्रवार'],
  ['Saturday', 'शनिवार'],
];

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const same = (value: string): Bilingual => ({ en: value, hi: value });
const httpUrl = (value: unknown): string => (/^https?:\/\//i.test(text(value)) ? text(value) : '');
export const pad2 = (n: number) => String(n).padStart(2, '0');

/** Reads "2027-02-28" and "Sunday, 28 February 2027". Returns null for anything else. */
export function parseDate(value: unknown): DateParts | null {
  const raw = text(value);
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const words = raw.match(/(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,})\.?,?\s+(\d{4})/);
  let year = 0;
  let month = 0;
  let day = 0;
  if (iso) {
    [year, month, day] = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
  } else if (words) {
    month = MONTHS.findIndex(([m]) => m.toLowerCase().startsWith(words[2].slice(0, 3).toLowerCase())) + 1;
    [year, day] = [Number(words[3]), Number(words[1])];
  }
  if (!year || month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { day, month, year, weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay() };
}

/** "Sunday, 28 February", with the year when asked. */
export function longDate(d: DateParts, withYear = false): Bilingual {
  const line = (i: 0 | 1) => `${DAYS[d.weekday][i]}, ${d.day} ${MONTHS[d.month - 1][i]}${withYear ? ` ${d.year}` : ''}`;
  return { en: line(0), hi: line(1) };
}

/** Reads "19:00" and "7:00 PM IST". Longer free text has no single clock time. */
function parseClock(value: unknown): { hour: number; minute: string } | null {
  const m = text(value).match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(am|pm)?\s*(?:ist)?$/i);
  if (!m) return null;
  const half = m[3]?.toLowerCase();
  const hour = half ? (Number(m[1]) % 12) + (half === 'pm' ? 12 : 0) : Number(m[1]);
  return hour < 24 ? { hour, minute: m[2] } : null;
}

function formatTime(value: unknown): Bilingual {
  const clock = parseClock(value);
  if (!clock) return same(text(value));
  const { hour, minute } = clock;
  const shown = `${hour % 12 || 12}:${minute}`;
  const part =
    hour >= 4 && hour < 12 ? 'सुबह' : hour >= 12 && hour < 16 ? 'दोपहर' : hour >= 16 && hour < 20 ? 'शाम' : 'रात';
  return { en: `${shown} ${hour < 12 ? 'am' : 'pm'}`, hi: `${part} ${shown} बजे` };
}

const WEDDING = /viva+h|phere|phera|wedding|shaadi|shadi|lagan|nikah|anand karaj|muhurt|varmala|jaimala|kanyadaan|marriage|baraat|barat/;
const KIND_WORDS: Array<[CeremonyKind, RegExp]> = [
  ['haldi', /haldi|pithi|mayian|ubtan|vatna|gaye holud/],
  ['mehendi', /mehe?ndi|mehn?di|henna/],
  ['reception', /reception|dinner|walima|lunch|feast/],
  ['ring', /engagement|sagai|\bring\b|roka/],
  ['sangeet', /sangeet|garba|dandiya|cocktail|dance|ladies|music|party/],
  ['puja', /puja|pooja|ganesh|tilak|havan|mandap|griha|katha|chooda|mameru|vidaa?i/],
];

/** Chooses the picture for a ceremony from its name. */
export function ceremonyKind(name: string): CeremonyKind {
  const lower = name.toLowerCase();
  if (WEDDING.test(lower) && !/reception/.test(lower)) return 'vivaah';
  return KIND_WORDS.find(([, words]) => words.test(lower))?.[0] || 'other';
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
  ring: 'सगाई',
  sagai: 'सगाई',
  roka: 'रोका',
  tilak: 'तिलक',
  'ganesh puja': 'गणेश पूजा',
  cocktail: 'कॉकटेल',
};

/** Hindi for the usual ceremony names. A name we do not know stays as the host wrote it. */
const hindiEventName = (name: string): string =>
  HINDI_NAMES[
    name
      .toLowerCase()
      .replace(/\s+(ceremony|night|function|party)$/, '')
      .trim()
  ] || name;

const DRESS_COLOURS: Array<[RegExp, string[]]> = [
  [/jewel/, ['#cf1c72', '#5b2a86', '#0f7a70']],
  [/yellow|haldi/, ['#fcc33c']],
  [/marigold|orange|saffron/, ['#f28a1e']],
  [/\breds?\b|maroon|crimson/, ['#b8232f']],
  [/coral|peach/, ['#ee6d4a']],
  [/\bgold/, ['#d9a441']],
  [/green|mehe?ndi|emerald/, ['#5a9a4a']],
  [/wine|plum/, ['#5a1b46']],
  [/pink|rose|blush/, ['#e58ba6']],
  [/purple|violet|lavender/, ['#6b3a8f']],
  [/powder blue|sky/, ['#9acfe3']],
  [/navy|indigo|royal blue/, ['#27498f']],
  [/teal|peacock/, ['#0b5a68']],
  [/ivory|cream|off.?white/, ['#fff3df']],
  [/\bwhite/, ['#ffffff']],
  [/black/, ['#1d1b1e']],
];

const swatchesFor = (dress: string) =>
  DRESS_COLOURS.flatMap(([word, colours]) => (word.test(dress.toLowerCase()) ? colours : [])).slice(0, 3);

function mapsUrlFor(...candidates: Array<{ url?: unknown; query?: string }>): string {
  for (const { url, query } of candidates) {
    if (httpUrl(url)) return httpUrl(url);
    if (query) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }
  return '';
}

/** Space on the doors is limited, so a long "First Middle Last" shows the first name only. */
const shortName = (name: string) => (name.length > 14 && name.includes(' ') ? name.split(/\s+/)[0] : name);

export const SAMPLE_DATE = '2027-02-28';

export const SAMPLE_EVENTS = [
  {
    id: 'sample-ring',
    name: 'Ring ceremony',
    name_hi: 'सगाई',
    date: '2027-02-25',
    time: '19:00',
    venue: 'Mirror Hall',
    attire: 'Powder blue and ivory',
  },
  {
    id: 'sample-mehendi',
    name: 'Mehendi',
    name_hi: 'मेहंदी',
    date: '2027-02-26',
    time: '11:00',
    venue: 'Rose Courtyard',
    attire: 'Greens and prints',
  },
  {
    id: 'sample-haldi',
    name: 'Haldi',
    name_hi: 'हल्दी',
    date: '2027-02-27',
    time: '10:00',
    venue: 'Garden Lawn',
    attire: 'Yellow and marigold',
  },
  {
    id: 'sample-sangeet',
    name: 'Sangeet',
    name_hi: 'संगीत',
    date: '2027-02-27',
    time: '19:30',
    venue: 'Durbar Hall',
    attire: 'Bright jewel colours',
  },
  {
    id: 'sample-vivaah',
    name: 'Vivaah',
    name_hi: 'विवाह',
    date: '2027-02-28',
    time: '18:45',
    venue: 'Water Pavilion',
    attire: 'Reds, corals and gold',
  },
  {
    id: 'sample-reception',
    name: 'Reception',
    name_hi: 'स्वागत समारोह',
    date: '2027-03-01',
    time: '20:00',
    venue: 'Palace Terrace',
    attire: 'Evening wear in wine and rose',
  },
];

export const SAMPLE_PHOTOS = [1, 2, 3, 4].map((n) => `${ART}/samples/ph${n}.webp`);
const SAMPLE_CAPTIONS: Bilingual[] = [
  { en: 'She laughed first', hi: 'पहले वही हँसी थी' },
  { en: 'One slow boat, one long talk', hi: 'एक नाव, एक लंबी बात' },
  { en: 'The answer was yes', hi: 'जवाब हाँ था' },
  { en: 'Off we go', hi: 'चलो, साथ चलें' },
];

const SAMPLE_TRIP = {
  byAir: { en: 'Taxis run from the city airport to the palace', hi: 'शहर के हवाई अड्डे से महल तक टैक्सी मिलती है' },
  byTrain: { en: 'The main railway station is a short drive away', hi: 'मुख्य रेलवे स्टेशन गाड़ी से थोड़ी ही दूर है' },
  stay: { en: 'Rooms are held nearby for our guests (sample)', hi: 'मेहमानों के लिए पास ही कमरे रखे गए हैं (नमूना)' },
};

function buildCeremonies(content: Raw, sample: boolean, mainMapsUrl: string, mainVenue: string): Ceremony[] {
  const own = Array.isArray(content.events) ? content.events.filter((e: Raw) => text(e?.name)) : [];
  const source: Raw[] = own.length ? own : sample ? SAMPLE_EVENTS : [];
  return source.map((event, index) => {
    const name = text(event.name);
    const date = parseDate(event.date) || parseDate(event.fullDate);
    const venue = text(event.venue);
    const dress = text(event.dressCode) || text(event.dress_code) || text(event.attire);
    return {
      key: `${text(event.id) || 'event'}-${index}`,
      id: name,
      kind: ceremonyKind(name),
      name: { en: name, hi: text(event.name_hi) || hindiEventName(name) },
      day: date ? longDate(date) : same(text(event.fullDate) || text(event.date)),
      time: formatTime(event.time),
      // "Courtyard Lawns, Rajmahal Gardens, Jaipur" needs only its first part once the main venue is known.
      venue: mainVenue && venue.endsWith(`, ${mainVenue}`) ? venue.slice(0, -mainVenue.length - 2) : venue,
      note: text(event.description) || text(event.note),
      mapsUrl: mapsUrlFor({ url: event.maps_url }, { url: event.mapUrl }, { url: mainMapsUrl }, { query: venue }),
      dress,
      swatches: swatchesFor(dress),
    };
  });
}

/** Indian time. Uses the clock of the wedding ceremony on that day when the host gave one. */
function weddingMoment(date: DateParts, content: Raw, sample: boolean): number {
  const own = Array.isArray(content.events) ? content.events.filter((e: Raw) => text(e?.name)) : [];
  const events: Raw[] = own.length ? own : sample ? SAMPLE_EVENTS : [];
  const main = events.find((e) => {
    const d = parseDate(e.date) || parseDate(e.fullDate);
    return ceremonyKind(text(e.name)) === 'vivaah' && d?.day === date.day && d.month === date.month;
  });
  const clock = parseClock(main?.time);
  return Date.UTC(date.year, date.month - 1, date.day, clock?.hour || 0, Number(clock?.minute || 0)) - 5.5 * 3600 * 1000;
}

function buildCalendar(content: Raw, date: DateParts, title: string, place: string) {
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
          'PRODID:-//Aahvaaan//Gulbahaar//EN',
          'BEGIN:VEVENT',
          `UID:${day}-gulbahaar@aahvaaan`,
          `DTSTAMP:${day}T000000Z`,
          `DTSTART;VALUE=DATE:${day}`,
          `DTEND;VALUE=DATE:${after}`,
          `SUMMARY:${clean(title)}`,
          `LOCATION:${clean(place)}`,
          'END:VEVENT',
          'END:VCALENDAR',
        ].join('\r\n'),
      )}`;
  return { google, ics };
}

export function buildGulbahaarContent(content: Raw = {}, isPreview = false, guestName = ''): GulbahaarContent {
  // Published invitations always carry their slug; previews and the demo do not.
  const sample = isPreview || !text(content.slug);
  const raw: Raw = content.morPankhDetails || content.details || {};
  const hindi: Raw = content.hindi || {};
  const pick = (key: string, fallback = '') => text(raw[key]) || text(content[key]) || (sample ? fallback : '');

  const brideName = text(content.brideName) || text(content.bride) || 'Ananya';
  const groomName = text(content.groomName) || text(content.groom) || 'Kabir';
  const brideHi = text(hindi.bride_name) || (sample && brideName === 'Ananya' ? 'अनन्या' : brideName);
  const groomHi = text(hindi.groom_name) || (sample && groomName === 'Kabir' ? 'कबीर' : groomName);
  const brideFull = pick('brideFullName') || brideName;
  const groomFull = pick('groomFullName') || groomName;

  // The live page passes a stand-in date when the host has not set one.
  const given = content.hasWeddingDate === false ? null : parseDate(content.weddingDate);
  const date = given || (sample ? parseDate(SAMPLE_DATE) : null);

  // "Wedding Venue" is the loader's stand-in for an empty venue, not something the host wrote.
  const givenVenue = text(content.venue) === 'Wedding Venue' ? '' : text(content.venue);
  const venueName = givenVenue || (sample ? 'Gulbahaar Palace (sample)' : '');
  const givenAddress = text(content.address);
  const address = givenAddress === venueName ? '' : givenAddress;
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
  const usesSamplePhotos = sample && (!photos.length || photos.every((p) => p.startsWith(`${ART}/samples/`)));
  const shownPhotos = photos.length ? photos : sample ? SAMPLE_PHOTOS : [];

  const travel: Raw = raw.travelInfo || {};
  const stay = [text(raw.stayInfo?.recommended), text(raw.stayInfo?.other)].filter(Boolean).join(' · ');
  const hasTravel = Boolean(text(travel.byAir) || text(travel.byTrain) || text(travel.byRoad) || stay);
  const useSampleTrip = sample && !hasTravel;
  const trip = [
    {
      title: { en: 'By air', hi: 'हवाई जहाज़ से' },
      text: useSampleTrip ? SAMPLE_TRIP.byAir : same(text(travel.byAir)),
    },
    {
      title: { en: 'By train', hi: 'रेल से' },
      text: useSampleTrip ? SAMPLE_TRIP.byTrain : same(text(travel.byTrain)),
    },
    { title: { en: 'By road', hi: 'सड़क से' }, text: same(text(travel.byRoad)) },
    { title: { en: 'Your stay', hi: 'आपका ठहरना' }, text: useSampleTrip ? SAMPLE_TRIP.stay : same(stay) },
  ].filter((part) => part.text.en);

  const hashtag =
    pick('hashtag') || `#${shortName(brideName).replace(/\s+/g, '')}Weds${shortName(groomName).replace(/\s+/g, '')}`;
  const deadline = pick('rsvpDeadline', '31 January 2027');
  const deadlineDate = parseDate(deadline);
  const hostedBy = pick('hostedBy');

  return {
    sample,
    bride: {
      name: { en: shortName(brideName), hi: shortName(brideHi) },
      fullName: { en: brideFull, hi: brideFull === brideName ? brideHi : brideFull },
      parents: pick('brideParents', 'Mrs. Kavita & Mr. Vikram Mehta'),
      grandparents: pick('brideGrandparents', 'Smt. Meenakshi & Shri Devendra Mehta'),
    },
    groom: {
      name: { en: shortName(groomName), hi: shortName(groomHi) },
      fullName: { en: groomFull, hi: groomFull === groomName ? groomHi : groomFull },
      parents: pick('groomParents', 'Mrs. Sunita & Mr. Rajesh Sharma'),
      grandparents: pick('groomGrandparents', 'Smt. Kamala Devi & Shri Harihar Sharma'),
    },
    guestName: text(content.guestName) || text(guestName).replace(/^namaste,\s*/i, ''),
    shloka: text(hindi.shloka) || '॥ श्री गणेशाय नमः ॥',
    invite: {
      en:
        familyNote ||
        'With the blessings of our elders, we invite you to the wedding of our children',
      hi:
        text(hindi.family_note) ||
        familyNote ||
        'अपने बड़ों के आशीर्वाद से, हम आपको अपने बच्चों के विवाह में सप्रेम आमंत्रित करते हैं',
    },
    date,
    moment: date ? weddingMoment(date, content, sample) : null,
    calendar: date
      ? buildCalendar(
          content,
          date,
          `${brideName} and ${groomName}: wedding`,
          [venueName, address].filter(Boolean).join(', '),
        )
      : null,
    photos: shownPhotos.map((src, i) => ({
      src,
      caption: captions[i] ? same(captions[i]) : usesSamplePhotos ? SAMPLE_CAPTIONS[i] || null : null,
    })),
    ceremonies: buildCeremonies(content, sample, mapsUrl, venueName),
    venue: venueName ? { name: { en: venueName, hi: text(hindi.venue_name) || venueName }, address, mapsUrl } : null,
    trip,
    hashtag: hashtag.startsWith('#') ? hashtag : `#${hashtag}`,
    rsvpDeadline: deadline
      ? deadlineDate
        ? {
            en: `${deadlineDate.day} ${MONTHS[deadlineDate.month - 1][0]} ${deadlineDate.year}`,
            hi: `${deadlineDate.day} ${MONTHS[deadlineDate.month - 1][1]} ${deadlineDate.year}`,
          }
        : same(deadline)
      : null,
    phone: pick('contactNumber'),
    personalNote: text(raw.personalNote),
    signOff: hostedBy
      ? { en: `With love, ${hostedBy}`, hi: `प्यार सहित, ${/[\u0900-\u097f]/.test(hostedBy) ? hostedBy : `${shortName(brideHi)} और ${shortName(groomHi)}`}` }
      : {
          en: `With love, ${shortName(brideName)} and ${shortName(groomName)}`,
          hi: `प्यार सहित, ${shortName(brideHi)} और ${shortName(groomHi)}`,
        },
    music: text(content.audioTrack) || text(content.musicTrack) || `${ART}/music.mp3`,
  };
}

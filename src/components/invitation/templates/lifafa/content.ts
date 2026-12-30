/**
 * Turns the invitation record into exactly what the Lifafa page shows.
 *
 * Dates, times, links and names are read by the same code as Gulbahaar, so both
 * designs treat a host's details alike. This file adds Lifafa's own sample
 * details and the few things that only this design needs.
 *
 * A published invitation never shows made-up facts: a detail the host left empty
 * is hidden. Samples appear only in the dashboard preview, the catalogue and the demo.
 */

import { buildGulbahaarContent, longDate, parseDate } from '../gulbahaar/content';
import type { Bilingual, Ceremony, CeremonyKind, DateParts, GulbahaarContent } from '../gulbahaar/content';

export type { Bilingual, DateParts } from '../gulbahaar/content';

export const ART = '/templates/lifafa';

export interface Celebration extends Omit<Ceremony, 'venue' | 'dress'> {
  venue: Bilingual;
  dress: Bilingual;
  /** Picture on the card, and outfit on the cord. */
  art: string;
  outfit: string;
  calendar: string;
}

export interface Partner {
  name: Bilingual;
  fullName: Bilingual;
  parents: Bilingual;
  grandparents: Bilingual;
  initial: string;
  photo: string;
  about: Bilingual | null;
}

export interface LifafaContent extends Pick<
  GulbahaarContent,
  'sample' | 'guestName' | 'shloka' | 'date' | 'moment' | 'phone' | 'personalNote' | 'rsvpDeadline' | 'trip' | 'music'
> {
  bride: Partner;
  groom: Partner;
  /** The host's own welcome note, when there is one. */
  note: Bilingual | null;
  /** One day, or two when the reception is on the day after the wedding. */
  days: Array<{ day: number; weekday: Bilingual }>;
  month: Bilingual;
  dateLine: Bilingual;
  calendar: GulbahaarContent['calendar'];
  /** True when the host's own events include the pheras, so the page can speak of them. */
  hasPheras: boolean;
  photos: string[];
  celebrations: Celebration[];
  venue: { name: Bilingual; address: Bilingual; mapsUrl: string; photo: string } | null;
  hashtag: string;
}

type Raw = Record<string, any>;

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const same = (value: string): Bilingual => ({ en: value, hi: value });
const isPhoto = (value: unknown) => /^(https?:\/\/|\/|blob:|data:image\/)/.test(text(value));

const CARD_ART: Record<CeremonyKind, string> = {
  haldi: 'haldi',
  mehendi: 'mehendi',
  sangeet: 'sangeet',
  vivaah: 'phere',
  reception: 'reception',
  ring: 'reception',
  puja: 'haldi',
  other: 'reception',
};
const OUTFITS = ['mehendi', 'sangeet', 'phere'];
const OUTFIT_FOR: Record<CeremonyKind, string> = {
  haldi: 'mehendi',
  mehendi: 'mehendi',
  sangeet: 'sangeet',
  vivaah: 'phere',
  reception: 'sangeet',
  ring: 'mehendi',
  puja: 'phere',
  other: 'phere',
};

export const SAMPLE_DATE = '2028-01-22';

/** The Hindi venue, Hindi dress and colours are extras that only the samples carry. */
export const SAMPLE_EVENTS = [
  {
    id: 'sample-mehendi',
    name: 'Mehendi',
    name_hi: 'मेहंदी',
    date: '2028-01-21',
    time: '15:00',
    venue: 'Lake Terrace',
    venue_hi: 'झील वाली छत',
    attire: 'Pastel pinks and leaf greens',
    attire_hi: 'हल्के गुलाबी और हरे रंग',
    swatches: ['#EBA9B4', '#9DBB7F', '#F2DFA6'],
  },
  {
    id: 'sample-sangeet',
    name: 'Sangeet',
    name_hi: 'संगीत',
    date: '2028-01-21',
    time: '20:00',
    venue: 'Moti Chowk',
    venue_hi: 'मोती चौक',
    attire: 'Midnight blues that catch the light',
    attire_hi: 'गहरा नीला, थोड़ी चमक के साथ',
    swatches: ['#1D3557', '#0F5C5A', '#C9CCD6'],
  },
  {
    id: 'sample-haldi',
    name: 'Haldi',
    name_hi: 'हल्दी',
    date: '2028-01-22',
    time: '10:00',
    venue: 'Neem Courtyard',
    venue_hi: 'नीम आँगन',
  },
  {
    id: 'sample-phere',
    name: 'Phere',
    name_hi: 'फेरे',
    date: '2028-01-22',
    time: '20:00',
    venue: 'Lakeside Mandap',
    venue_hi: 'झील किनारे मंडप',
    attire: 'Rani pink, wine and old gold',
    attire_hi: 'रानी, गहरा लाल और सुनहरा',
    swatches: ['#C2185B', '#7A1230', '#D3A445'],
  },
  {
    id: 'sample-reception',
    name: 'Reception',
    name_hi: 'स्वागत समारोह',
    date: '2028-01-23',
    time: '19:30',
    venue: 'Durbar Hall',
    venue_hi: 'दरबार हॉल',
  },
];

export const SAMPLE_DETAILS = {
  brideParents: 'Mrs. Sunita & Mr. Rajesh Kothari',
  brideParentsHi: 'श्रीमती सुनीता और श्री राजेश कोठारी',
  groomParents: 'Mrs. Meenal & Mr. Arvind Bhandari',
  groomParentsHi: 'श्रीमती मीनल और श्री अरविंद भंडारी',
  brideGrandparents: 'Mrs. Kamla Devi & Late Shri Bhanwarlal Kothari',
  brideGrandparentsHi: 'श्रीमती कमला देवी और स्वर्गीय श्री भंवरलाल कोठारी',
};
export const SAMPLE_VENUE = { name: 'Jheel Haveli', nameHi: 'झील हवेली', address: 'Udaipur', addressHi: 'उदयपुर' };
export const SAMPLE_MAPS = 'https://www.google.com/maps/search/?api=1&query=Lake+Pichola+Udaipur';
const SAMPLE_PAIR = { bride: `${ART}/samples/couple-1.webp`, groom: `${ART}/samples/couple-2.webp` };

/** First letter as a reader sees it, so a Hindi vowel sign stays with its consonant. */
function initialOf(name: string): string {
  const trimmed = name.trim();
  const Segmenter = (Intl as any).Segmenter;
  const letter = Segmenter
    ? [...new Segmenter('hi', { granularity: 'grapheme' }).segment(trimmed)][0]?.segment
    : Array.from(trimmed)[0];
  return (letter || '').toUpperCase();
}

const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');

/** A Google Calendar link: three hours from the start, or the whole day when the time is not a single clock time. */
function calendarLink(title: string, date: DateParts | null, time: string, place: string): string {
  if (!date) return '';
  const clock = time.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(am|pm)?\s*(?:ist)?$/i);
  const midnight = Date.UTC(date.year, date.month - 1, date.day);
  let dates = `${stamp(midnight).slice(0, 8)}/${stamp(midnight + 864e5).slice(0, 8)}`;
  if (clock) {
    const half = clock[3]?.toLowerCase();
    const hour = half ? (Number(clock[1]) % 12) + (half === 'pm' ? 12 : 0) : Number(clock[1]);
    const start = midnight + (hour * 60 + Number(clock[2]) - 330) * 6e4; // Indian time
    dates = `${stamp(start)}/${stamp(start + 3 * 36e5)}`;
  }
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates,
    location: place,
  })}`;
}

export function buildLifafaContent(content: Raw = {}, isPreview = false, guestName = ''): LifafaContent {
  // Published invitations always carry their slug; previews and the demo do not.
  const sample = isPreview || !text(content.slug);
  const given: Raw = content.morPankhDetails || content.details || {};
  const own: Raw[] = (Array.isArray(content.events) ? content.events : []).filter((e: Raw) => text(e?.name));
  const events: Raw[] = own.length ? own : sample ? SAMPLE_EVENTS : [];

  // Lifafa's samples go in first, so that Gulbahaar's never show here.
  let source: Raw = { ...content, events };
  let details = given;
  const sampleVenue = sample && !text(content.venue);
  const brideGiven = text(content.brideName) || text(content.bride) || 'Naina';
  const groomGiven = text(content.groomName) || text(content.groom) || 'Veer';
  const usesSampleNames = sample && brideGiven === 'Naina' && groomGiven === 'Veer';
  if (sample) {
    const filled = Object.fromEntries(Object.entries(given).filter(([, value]) => value));
    details = { ...(filled.brideParents || filled.groomParents ? {} : SAMPLE_DETAILS), ...filled };
    source = {
      ...source,
      weddingDate: text(content.weddingDate) || SAMPLE_DATE,
      hasWeddingDate: true,
      ...(usesSampleNames && {
        brideName: 'Naina',
        groomName: 'Veer',
        hindi: { bride_name: 'नैना', groom_name: 'वीर', ...content.hindi },
      }),
      ...(sampleVenue && {
        venue: SAMPLE_VENUE.name,
        address: SAMPLE_VENUE.address,
        maps_url: SAMPLE_MAPS,
        hindi: {
          ...(usesSampleNames && { bride_name: 'नैना', groom_name: 'वीर' }),
          venue_name: SAMPLE_VENUE.nameHi,
          ...content.hindi,
        },
      }),
    };
  }
  const base = buildGulbahaarContent({ ...source, morPankhDetails: details }, isPreview, guestName);

  const detail = (key: string): Bilingual => {
    const value = text(details[key]);
    return { en: value, hi: text(details[`${key}Hi`]) || value };
  };
  const photo = (key: string) => (isPhoto(details[key]) ? text(details[key]) : '');

  // The host's own photographs are the ones that did not come with a template.
  const gallery: string[] = (Array.isArray(content.gallery) ? content.gallery : []).filter(isPhoto);
  const ownPair = photo('bridePhoto') && photo('groomPhoto');
  const samplePair = sample && !gallery.length && !ownPair;

  const couple = `${base.bride.name.en} & ${base.groom.name.en}`;
  const mainPlace = [base.venue?.name.en, base.venue?.address].filter(Boolean).join(', ');
  let lastOutfit = '';
  const celebrations = base.ceremonies.map((ceremony, i): Celebration => {
    const event = events[i];
    const date = parseDate(event.date) || parseDate(event.fullDate);
    let outfit = '';
    if (ceremony.dress) {
      outfit = OUTFIT_FOR[ceremony.kind];
      // Two outfits side by side should not be the same picture.
      if (outfit === lastOutfit) outfit = OUTFITS[(OUTFITS.indexOf(outfit) + 1) % OUTFITS.length];
      lastOutfit = outfit;
    }
    return {
      ...ceremony,
      venue: { en: ceremony.venue, hi: text(event.venue_hi) || ceremony.venue },
      dress: { en: ceremony.dress, hi: text(event.attire_hi) || ceremony.dress },
      swatches: Array.isArray(event.swatches) ? event.swatches : ceremony.swatches,
      art: CARD_ART[ceremony.kind],
      outfit,
      calendar: calendarLink(
        `${couple}: ${ceremony.name.en}`,
        date,
        text(event.time),
        [ceremony.venue, mainPlace].filter((part, k, all) => part && all.indexOf(part) === k).join(', '),
      ),
    };
  });

  const { date } = base;
  const nextDay = date && new Date(Date.UTC(date.year, date.month - 1, date.day + 1));
  const reception =
    nextDay &&
    events
      .map((event, i) => ({ kind: base.ceremonies[i]?.kind, on: parseDate(event.date) || parseDate(event.fullDate) }))
      .find(
        ({ kind, on }) =>
          kind === 'reception' &&
          on &&
          on.day === nextDay.getUTCDate() &&
          on.month === date.month &&
          on.year === date.year,
      )?.on;
  const shown = [date, reception].filter(Boolean) as DateParts[];
  // "Saturday, 22 January 2028" gives the weekday, and "January 2028" after the number.
  const weekday = (d: DateParts): Bilingual => {
    const line = longDate(d);
    return { en: line.en.split(',')[0], hi: line.hi.split(',')[0] };
  };
  const monthOf = (lang: 'en' | 'hi') => (date ? longDate(date, true)[lang].replace(/^[^,]*,\s*\d+\s+/, '') : '');
  const month = { en: monthOf('en'), hi: monthOf('hi') };

  const person = (side: 'bride' | 'groom'): Partner => ({
    name: base[side].name,
    fullName: base[side].fullName,
    parents: detail(`${side}Parents`),
    grandparents: detail(`${side}Grandparents`),
    initial: initialOf(base[side].name.en),
    photo: ownPair ? photo(`${side}Photo`) : samplePair ? SAMPLE_PAIR[side] : '',
    about: null,
  });
  const bride = person('bride');
  const groom = person('groom');
  if (samplePair) {
    bride.about = {
      en: `${bride.name.en} is first on every dance floor and last to leave it. ${groom.name.en} learnt to dance for this wedding.`,
      hi: `${bride.name.hi} हर शादी में सबसे पहले नाचती हैं और सबसे बाद में रुकती हैं।`,
    };
    groom.about = {
      en: `${groom.name.en} speaks little and makes very good tea. It was the tea that settled it for ${bride.name.en}.`,
      hi: `${groom.name.hi} कम बोलते हैं और चाय बहुत अच्छी बनाते हैं। ${bride.name.hi} को दूसरी बात ने मना लिया।`,
    };
  }

  const note = text(content.familyNote);
  const noteHi = text(content.hindi?.family_note);
  const travelGiven = ['byAir', 'byTrain', 'byRoad'].some((key) => text(details.travelInfo?.[key]));
  const stayGiven = text(details.stayInfo?.recommended) || text(details.stayInfo?.other);

  return {
    sample,
    bride,
    groom,
    guestName: base.guestName,
    shloka: base.shloka,
    note: note || noteHi ? { en: note || noteHi, hi: noteHi || note } : null,
    date,
    days: shown.map((d) => ({ day: d.day, weekday: weekday(d) })),
    month,
    dateLine: {
      en: `${shown.map((d) => d.day).join(' & ')} ${month.en}`.trim(),
      hi: `${shown.map((d) => d.day).join(' और ')} ${month.hi}`.trim(),
    },
    moment: base.moment,
    calendar: base.calendar && {
      ...base.calendar,
      ics: base.calendar.ics.replace(/gulbahaar/gi, 'Lifafa'),
    },
    hasPheras: celebrations.some((c) => /pher|viva+h|kanyadaan|shaadi|shadi|lagan/i.test(c.id)),
    photos: gallery,
    celebrations,
    venue: base.venue && {
      name: base.venue.name,
      address: {
        en: base.venue.address,
        hi: sample && base.venue.address === SAMPLE_VENUE.address ? SAMPLE_VENUE.addressHi : base.venue.address,
      },
      mapsUrl: base.venue.mapsUrl,
      photo: photo('venuePhoto'),
    },
    trip: travelGiven || stayGiven ? base.trip : [],
    hashtag: text(details.hashtag) && `#${text(details.hashtag).replace(/^#/, '')}`,
    rsvpDeadline: text(details.rsvpDeadline) ? base.rsvpDeadline : null,
    phone: base.phone,
    personalNote: base.personalNote,
    music: text(content.audioTrack) || text(content.musicTrack) || `${ART}/music.mp3`,
  };
}

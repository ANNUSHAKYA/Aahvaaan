'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import gsap from 'gsap';
import DepthParallaxFrame from '../shared/DepthParallaxFrame';
import { useInviteLanguage } from '../shared/InviteLanguageContext';
import {
  Calendar,
  Clock,
  MapPin,
  Shirt,
  Plane,
  TrainFront,
  Car,
  BedDouble,
  Phone,
  Instagram,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ExternalLink,
  Check,
  Heart,
  Sparkles,
  Download,
  Camera,
} from 'lucide-react';
import {
  LotusDivider,
  LotusFlower,
  MorPankhFeather,
} from './mor-pankh/MorPankhArt';

type EventItem = {
  id?: string;
  name: string;
  name_hi?: string;
  tagline?: string;
  date?: string;
  time?: string;
  venue?: string;
  maps_url?: string;
  mapUrl?: string;
  dressCode?: string;
  dress_code?: string;
  description?: string;
};

type MorPankhDetails = {
  groomFullName?: string;
  brideFullName?: string;
  groomParents?: string;
  brideParents?: string;
  groomGrandparents?: string;
  brideGrandparents?: string;
  groomPhoto?: string;
  bridePhoto?: string;
  venuePhoto?: string;
  invitationTitle?: string;
  storySubtitle?: string;
  galleryCaptions?: string[];
  travelInfo?: {
    byAir?: string;
    byTrain?: string;
    byRoad?: string;
  };
  stayInfo?: {
    recommended?: string;
    other?: string;
  };
  compliments?: Array<{ familyName: string; relationship: string }>;
  personalNote?: string;
  rsvpDeadline?: string;
  hashtag?: string;
  instagram?: string;
  contactNumber?: string;
  hostedBy?: string;
};

const DEFAULT_EVENTS: EventItem[] = [
  {
    id: 'haldi',
    name: 'Haldi',
    tagline: 'A SPLASH OF LOVE · A BRIGHTER TOMORROW',
    date: 'Saturday, 12 December 2026',
    time: '10:30 AM IST',
    venue: 'Courtyard Lawns, Rambagh Palace, Jaipur',
    dressCode: 'Marigold Yellow & Ivory Indian Wear',
    description: 'Golden turmeric blessings, folk melodies, and joyful morning rituals.',
  },
  {
    id: 'sangeet',
    name: 'Sangeet',
    tagline: 'MUSIC BRINGS US CLOSER',
    date: 'Sunday, 13 December 2026',
    time: '7:00 PM IST',
    venue: 'Diwan-e-Khas Pavilion, Rambagh Palace, Jaipur',
    dressCode: 'Royal Jewel-Toned Indo-Western',
    description: 'An enchanted evening of dance performances, dholak beats, and celebration.',
  },
  {
    id: 'vivaah',
    name: 'Vivaah / Phere',
    tagline: 'TWO SOULS · SEVEN PROMISES · A LIFETIME TOGETHER',
    date: 'Monday, 14 December 2026',
    time: '4:30 PM (Baraat) · 7:15 PM (Phere)',
    venue: 'Suryavanshi Mandap, Rambagh Palace, Jaipur',
    dressCode: 'Traditional Heritage Attire',
    description: 'Sacred Vedic chants around the holy fire as two families become one.',
  },
  {
    id: 'reception',
    name: 'Reception',
    tagline: 'GOOD FOOD · GREAT COMPANY · A BRIGHTER TOMORROW',
    date: 'Tuesday, 15 December 2026',
    time: '8:00 PM IST',
    venue: 'Royal Ballroom, Rambagh Palace, Jaipur',
    dressCode: 'Regal Evening Formals & Silk Sarees',
    description: 'Candlelit dinner, toasts, and celebratory music under palace chandeliers.',
  },
];

function formatDotDate(raw?: string): string {
  if (!raw) return '14•12•2026';
  const trimmed = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    const [y, m, d] = trimmed.slice(0, 10).split('-');
    return `${d}•${m}•${y}`;
  }
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    const dd = String(parsed.getDate()).padStart(2, '0');
    const mm = String(parsed.getMonth() + 1).padStart(2, '0');
    const yyyy = parsed.getFullYear();
    return `${dd}•${mm}•${yyyy}`;
  }
  return trimmed;
}

function buildMapsUrl(mapsUrl?: string, venueName?: string, venueAddress?: string): string {
  if (mapsUrl && /^https?:\/\//i.test(mapsUrl.trim())) {
    return mapsUrl.trim();
  }
  const query =
    [venueName, venueAddress].filter(Boolean).join(', ') || 'Rambagh Palace, Jaipur, Rajasthan';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function buildGoogleCalendarUrl(params: {
  title: string;
  dateStr?: string;
  venue?: string;
  description?: string;
}): string {
  const iso =
    params.dateStr && /^\d{4}-\d{2}-\d{2}/.test(params.dateStr)
      ? params.dateStr.slice(0, 10).replace(/-/g, '')
      : '20261214';
  const start = `${iso}T113000Z`;
  const end = `${iso}T163000Z`;
  const query = new URLSearchParams({
    action: 'TEMPLATE',
    text: params.title,
    dates: `${start}/${end}`,
    location: params.venue || 'Rambagh Palace, Jaipur, Rajasthan',
    details: params.description || 'Warmly welcoming you to celebrate with our families.',
  });
  return `https://calendar.google.com/calendar/render?${query.toString()}`;
}

function buildClientIcsHref(params: {
  title: string;
  dateStr?: string;
  venue?: string;
  description?: string;
}): string {
  const iso =
    params.dateStr && /^\d{4}-\d{2}-\d{2}/.test(params.dateStr)
      ? params.dateStr.slice(0, 10).replace(/-/g, '')
      : '20261214';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Aahvaaan//Morpankh Vivah//EN',
    'BEGIN:VEVENT',
    `DTSTART;TZID=Asia/Kolkata:${iso}T170000`,
    `DTEND;TZID=Asia/Kolkata:${iso}T230000`,
    `SUMMARY:${params.title.replace(/[\r\n]/g, ' ')}`,
    `LOCATION:${(params.venue || '').replace(/[\r\n]/g, ' ')}`,
    `DESCRIPTION:${(params.description || '').replace(/[\r\n]/g, ' ')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines)}`;
}

function PreviewRsvpForm({
  events,
  rsvpDeadline,
  icsHref,
  gcalHref,
}: {
  events: EventItem[];
  rsvpDeadline: string;
  icsHref: string;
  gcalHref: string;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [partySize, setPartySize] = useState('2');
  const [message, setMessage] = useState('');
  const [choices, setChoices] = useState<Record<string, 'yes' | 'maybe' | 'no'>>(() => {
    const map: Record<string, 'yes' | 'maybe' | 'no'> = {};
    events.slice(0, 6).forEach((ev) => {
      map[ev.name] = 'yes';
    });
    return map;
  });
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  function handlePreviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (phone.trim()) {
      const digits = phone.replace(/[\s+\-()]/g, '');
      if (digits.length < 7 || digits.length > 15 || !/^\d+$/.test(digits)) {
        setError('Please enter a valid phone number.');
        return;
      }
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-md py-4 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#0E4D4F] text-[#E3D3AE] shadow-md">
          <Check size={22} />
        </div>
        <h4 className="font-serif text-3xl font-semibold text-[#0E4D4F]">
          Thank You for Replying
        </h4>
        <p className="mt-2 font-body text-[15px] text-[#4E4239]">
          Preview confirmation recorded for <strong className="text-[#0E4D4F]">{name}</strong> ({partySize} guests).
        </p>
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <a
            href={icsHref}
            download="morpankh-wedding.ics"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#0E4D4F] px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#FAF7F2]"
          >
            <Calendar size={14} /> Add to Calendar (.ics)
          </a>
          <a
            href={gcalHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#0E4D4F] px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#0E4D4F]"
          >
            Google Calendar
          </a>
        </div>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-4 text-xs font-medium text-[#0E4D4F] underline underline-offset-4"
        >
          Edit sample RSVP
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handlePreviewSubmit} className="mx-auto max-w-md space-y-3.5 text-left">
      <label className="block border-b border-[#B69A70]/60 pb-1.5">
        <span className="block font-serif text-[15px] font-semibold text-[#0E4D4F]">Name:</span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={80}
          placeholder="Your full name"
          className="mt-1 w-full bg-transparent px-1 py-1.5 text-[15px] text-[#2F2925] placeholder:text-[#8E7D6A]/70 focus:outline-none"
        />
      </label>

      <label className="block border-b border-[#B69A70]/60 pb-1.5">
        <span className="block font-serif text-[15px] font-semibold text-[#0E4D4F]">Phone:</span>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          maxLength={20}
          placeholder="+91 98765 43210"
          className="mt-1 w-full bg-transparent px-1 py-1.5 text-[15px] text-[#2F2925] placeholder:text-[#8E7D6A]/70 focus:outline-none"
        />
      </label>

      <label className="block border-b border-[#B69A70]/60 pb-1.5">
        <span className="block font-serif text-[15px] font-semibold text-[#0E4D4F]">
          Number of Guests:
        </span>
        <select
          value={partySize}
          onChange={(e) => setPartySize(e.target.value)}
          className="mt-1 w-full bg-transparent px-1 py-1.5 text-[15px] text-[#2F2925] focus:outline-none"
        >
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <option key={n} value={String(n)}>
              {n} {n === 1 ? 'Guest' : 'Guests'}
            </option>
          ))}
        </select>
      </label>

      <label className="block border-b border-[#B69A70]/60 pb-1.5">
        <span className="block font-serif text-[15px] font-semibold text-[#0E4D4F]">Message:</span>
        <textarea
          rows={2}
          maxLength={300}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Your blessings or note for the couple…"
          className="mt-1 w-full resize-none bg-transparent px-1 py-1 text-[15px] text-[#2F2925] placeholder:text-[#8E7D6A]/70 focus:outline-none"
        />
      </label>

      <div className="pt-1 overflow-hidden rounded-lg border border-[#B69A70]">
        <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr] bg-[#0E4D4F] text-[#FAF7F2] text-xs font-serif tracking-wider">
          <div className="px-3 py-2.5 text-left font-semibold">Event</div>
          <div className="px-2 py-2.5 text-center font-semibold">Yes</div>
          <div className="px-2 py-2.5 text-center font-semibold">Maybe</div>
          <div className="px-2 py-2.5 text-center font-semibold">No</div>
        </div>
        <div className="divide-y divide-[#C8A253]/40 bg-[#FAF7F2]/80">
          {events.slice(0, 6).map((ev, idx) => (
            <div
              key={ev.id || `${ev.name}-${idx}`}
              className="grid grid-cols-[1.4fr_1fr_1fr_1fr] items-center text-[15px] text-[#0E4D4F]"
            >
              <span className="px-3 py-2.5 font-serif font-medium truncate">{ev.name}</span>
              {(['yes', 'maybe', 'no'] as const).map((opt) => (
                <label
                  key={opt}
                  className="flex min-h-[42px] cursor-pointer items-center justify-center border-l border-[#C8A253]/30 hover:bg-[#0E4D4F]/5"
                >
                  <input
                    type="radio"
                    name={`preview-ev-${idx}`}
                    checked={(choices[ev.name] || 'yes') === opt}
                    onChange={() => setChoices((prev) => ({ ...prev, [ev.name]: opt }))}
                    aria-label={`${ev.name}: ${opt}`}
                    className="h-4 w-4 accent-[#0E4D4F]"
                  />
                </label>
              ))}
            </div>
          ))}
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0E4D4F] to-[#1D6A6C] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF7F2] shadow-md transition hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A70]"
      >
        <Heart size={14} />
        Submit RSVP
      </button>

      <div className="pt-1 text-center space-y-1">
        <p className="font-serif text-sm text-[#0E4D4F]">
          Please reply by <span className="font-script text-base">{rsvpDeadline}</span>
        </p>
        <p className="text-xs text-[#6B5E52]">Your reply is shared with the hosts only.</p>
      </div>
    </form>
  );
}

/**
 * Shared 5:7 Royal Page Sheet wrapper matching PDF page geometry with container queries.
 */
function PdfPageSheet({
  id,
  ariaLabel,
  pageImage,
  children,
  behindImage,
  maxWidthClass = 'max-w-[560px]',
}: {
  id?: string;
  ariaLabel?: string;
  pageImage: string;
  children?: React.ReactNode;
  behindImage?: React.ReactNode;
  maxWidthClass?: string;
}) {
  return (
    <DepthParallaxFrame
      className={`mx-auto w-full ${maxWidthClass} rounded-2xl`}
      sheenColor="rgba(212, 175, 55, 0.16)"
    >
      <section
        id={id}
        aria-label={ariaLabel}
        className="relative w-full aspect-[5/7] overflow-hidden rounded-2xl border border-[#D4AF37]/50 bg-[#FAF5EA] shadow-[0_26px_70px_rgba(3,18,19,0.55)]"
        style={{ containerType: 'inline-size' }}
      >
        {/* Uploaded photo layers placed behind transparent PDF cutouts */}
        {behindImage && (
          <div className="absolute inset-0 z-0 overflow-hidden">{behindImage}</div>
        )}

        {/* Authentic cleaned PDF page artwork */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={pageImage}
          alt=""
          aria-hidden="true"
          loading={pageImage.includes('page-01') ? 'eager' : 'lazy'}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full select-none object-cover"
        />

        {/* Dynamic interactive typography & controls */}
        <div className="relative z-20 h-full w-full">{children}</div>
      </section>
    </DepthParallaxFrame>
  );
}

export default function MorPankhInvitation({
  template,
  content = {},
  guestName,
  rsvpComponent,
  isPreview = false,
}: {
  template?: { colors?: { primary?: string; accent?: string; bg?: string; secondary?: string } } | null;
  content?: Record<string, any>;
  guestName?: string;
  rsvpComponent?: React.ReactNode;
  isPreview?: boolean;
}) {
  const { lang } = useInviteLanguage();
  const isHindi = lang === 'hi';
  const hindi = (content.hindi || {}) as Record<string, string>;

  const groom = (content.groomName || content.groom || 'Kabir').trim() || 'Kabir';
  const bride = (content.brideName || content.bride || 'Ananya').trim() || 'Ananya';

  const displayGroom = isHindi && hindi.groom_name?.trim() ? hindi.groom_name.trim() : groom;
  const displayBride = isHindi && hindi.bride_name?.trim() ? hindi.bride_name.trim() : bride;

  const palette = {
    primary: content.paletteOverride?.primary || template?.colors?.primary || '',
    accent: content.paletteOverride?.accent || template?.colors?.accent || '',
    bg: content.paletteOverride?.bg || template?.colors?.bg || '',
  };

  const details: MorPankhDetails = useMemo(() => {
    const raw = (content.morPankhDetails || content.details || {}) as MorPankhDetails;
    return {
      groomFullName: raw.groomFullName || content.groomFullName || `Chi. ${groom} Sharma`,
      brideFullName: raw.brideFullName || content.brideFullName || `Sau. Ka. ${bride} Mehta`,
      groomParents: raw.groomParents || content.groomParents || 'Mrs. Sunita & Mr. Rajesh Sharma',
      brideParents: raw.brideParents || content.brideParents || 'Mrs. Kavita & Mr. Vikram Mehta',
      groomGrandparents:
        raw.groomGrandparents ||
        content.groomGrandparents ||
        'Late Smt. Kamala Devi & Shri Harihar Sharma',
      brideGrandparents:
        raw.brideGrandparents ||
        content.brideGrandparents ||
        'Smt. Meenakshi & Shri Devendra Mehta',
      groomPhoto: raw.groomPhoto || content.groomPhoto || '',
      bridePhoto: raw.bridePhoto || content.bridePhoto || '',
      venuePhoto: raw.venuePhoto || content.venuePhoto || '',
      invitationTitle: raw.invitationTitle || content.invitationTitle || 'Morpankh Vivah',
      storySubtitle:
        raw.storySubtitle || content.storySubtitle || 'Three moments. A lifetime of love.',
      galleryCaptions:
        Array.isArray(raw.galleryCaptions) && raw.galleryCaptions.length > 0
          ? raw.galleryCaptions
          : ['#TheWeddingStory', '#Adventures', '#Forever'],
      travelInfo: {
        byAir: raw.travelInfo?.byAir || 'Jaipur International Airport (JAI) · 25 min drive',
        byTrain: raw.travelInfo?.byTrain || 'Jaipur Junction Railway Station · 15 min drive',
        byRoad: raw.travelInfo?.byRoad || 'NH 48 via Bhawani Singh Road, Rambagh Circle',
      },
      stayInfo: {
        recommended:
          raw.stayInfo?.recommended || 'Rambagh Palace & Jai Mahal Palace (Host Blocks Available)',
        other: raw.stayInfo?.other || 'ITC Rajputana, Taj Devi Ratn & Marriott Jaipur',
      },
      compliments:
        Array.isArray(raw.compliments) && raw.compliments.length === 4
          ? raw.compliments
          : [
              { familyName: 'Sharma Family', relationship: "Groom's Paternal Family" },
              { familyName: 'Verma Family', relationship: "Groom's Maternal Family" },
              { familyName: 'Mehta Family', relationship: "Bride's Paternal Family" },
              { familyName: 'Gupta Family', relationship: "Bride's Maternal Family" },
            ],
      personalNote:
        raw.personalNote ||
        `As we begin this beautiful new chapter, we want to take a moment to say how truly grateful we are for your love, support and presence in our lives.\n\nHaving you with us makes our celebration all the more special, and we feel so lucky to share this journey with our family and friends.\n\nThank you for being a part of our story.`,
      rsvpDeadline: raw.rsvpDeadline || '30 November 2026',
      hashtag:
        raw.hashtag || `#${groom.replace(/\s+/g, '')}Weds${bride.replace(/\s+/g, '')}`,
      instagram:
        raw.instagram ||
        `@${groom.toLowerCase().replace(/\s+/g, '')}weds${bride.toLowerCase().replace(/\s+/g, '')}`,
      contactNumber: raw.contactNumber || '+91 98290 00108',
      hostedBy: raw.hostedBy || 'Sharma & Mehta families',
    };
  }, [content, groom, bride]);

  const rawDate = content.weddingDate || '2026-12-14';
  const dotDateDisplay = formatDotDate(content.weddingDateDisplay || rawDate);
  const venueName = content.venue || 'Rambagh Palace, Jaipur, Rajasthan';
  const displayVenue = isHindi && hindi.venue_name?.trim() ? hindi.venue_name.trim() : venueName;
  const venueAddress = content.address || 'Bhawani Singh Road, Rambagh, Jaipur, Rajasthan 302005';
  const resolvedMapsUrl = buildMapsUrl(content.maps_url || content.mapUrl, venueName, venueAddress);

  const familyInviteMessage =
    content.familyNote ||
    'Your presence will make our special day even more memorable. Join us as we begin this beautiful journey together, surrounded by family, friends and loved ones.';
  const displayFamilyNote =
    isHindi && hindi.family_note?.trim() ? hindi.family_note.trim() : familyInviteMessage;
  const displayShloka =
    isHindi && hindi.shloka?.trim()
      ? hindi.shloka.trim()
      : hindi.shloka?.trim() || '॥ आप सादर आमंत्रित हैं ॥';

  const eventDisplayName = (ev: EventItem) =>
    isHindi && ev.name_hi?.trim() ? ev.name_hi.trim() : ev.name;

  const events: EventItem[] = useMemo(() => {
    if (Array.isArray(content.events) && content.events.length > 0) {
      return content.events.map((ev: EventItem, idx: number) => ({
        ...DEFAULT_EVENTS[idx % DEFAULT_EVENTS.length],
        ...ev,
        dressCode:
          ev.dressCode || ev.dress_code || DEFAULT_EVENTS[idx % DEFAULT_EVENTS.length]?.dressCode,
      }));
    }
    return DEFAULT_EVENTS;
  }, [content.events]);

  const findEventByKeyword = (keywords: string[], fallbackIndex: number): EventItem => {
    const match = events.find((e) =>
      keywords.some((k) => (e.name || '').toLowerCase().includes(k))
    );
    return match || events[fallbackIndex] || DEFAULT_EVENTS[fallbackIndex];
  };

  const haldiEvent = findEventByKeyword(['haldi', 'pithi', 'mayian'], 0);
  const sangeetEvent = findEventByKeyword(['sangeet', 'mehendi', 'cocktail', 'dance'], 1);
  const vivaahEvent = findEventByKeyword(
    ['vivaah', 'vivah', 'phere', 'wedding', 'shaadi', 'lagan'],
    2
  );
  const receptionEvent = findEventByKeyword(['reception', 'dinner', 'walima'], 3);

  const galleryPhotos: string[] = Array.isArray(content.gallery)
    ? content.gallery
    : Array.isArray(content.photos)
      ? content.photos
      : [];

  const hasNoMusic = content.musicChoice === 'none';
  const resolvedAudioUrl = useMemo(() => {
    if (hasNoMusic) return '';
    return (
      content.musicMeta?.audio_url || content.audioTrack || '/templates/mor-pankh/media/music.mp3'
    );
  }, [hasNoMusic, content.musicMeta?.audio_url, content.audioTrack]);

  const musicTrackTitle =
    content.musicTitle || content.musicMeta?.title || 'Morpankh Royal Shehnai';

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const section2Ref = useRef<HTMLDivElement | null>(null);
  const heroOverlayRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !heroOverlayRef.current) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.mor-hero-stagger', {
        y: 16,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroOverlayRef);
    return () => ctx.revert();
  }, []);

  const [hasOpened, setHasOpened] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [audioUnavailable, setAudioUnavailable] = useState(false);

  useEffect(() => {
    setAudioUnavailable(false);
    if (!audioRef.current) return;
    audioRef.current.pause();
    setIsPlaying(false);
  }, [resolvedAudioUrl]);

  const startMusicFromUserGesture = () => {
    if (!resolvedAudioUrl || hasNoMusic || audioUnavailable || !audioRef.current) return;
    try {
      audioRef.current.volume = isMuted ? 0 : 0.45;
      const playPromise = audioRef.current.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      } else {
        setIsPlaying(true);
      }
    } catch {
      setAudioUnavailable(true);
    }
  };

  const togglePlayPause = () => {
    if (!audioRef.current || !resolvedAudioUrl || audioUnavailable) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      startMusicFromUserGesture();
    }
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (audioRef.current) {
      audioRef.current.muted = next;
      audioRef.current.volume = next ? 0 : 0.45;
    }
  };

  const handleOpenInvitation = () => {
    setHasOpened(true);
    startMusicFromUserGesture();
    setTimeout(() => {
      section2Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 180);
  };

  const slug = content.slug;
  const icsHref = slug
    ? `/api/ics/${encodeURIComponent(slug)}?event=0`
    : buildClientIcsHref({
        title: `${groom} & ${bride} Wedding`,
        dateStr: rawDate,
        venue: `${venueName}, ${venueAddress}`,
        description: familyInviteMessage,
      });

  const gcalHref = buildGoogleCalendarUrl({
    title: `${groom} & ${bride} — ${details.invitationTitle}`,
    dateStr: rawDate,
    venue: `${venueName}, ${venueAddress}`,
    description: familyInviteMessage,
  });

  const cleanPhoneHref = details.contactNumber
    ? `tel:${details.contactNumber.replace(/[^+\d]/g, '')}`
    : '#';

  const cleanIgHandle = (details.instagram || '').replace(/^@/, '');
  const instagramHref = cleanIgHandle
    ? `https://www.instagram.com/${encodeURIComponent(cleanIgHandle)}`
    : '#';

  const captions = details.galleryCaptions || ['#TheWeddingStory', '#Adventures', '#Forever'];

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`relative w-full overflow-x-hidden bg-gradient-to-b from-[#072B2C] via-[#062223] to-[#041819] px-2.5 py-5 sm:px-6 sm:py-10 space-y-6 sm:space-y-10 text-[#2F2925] selection:bg-[#0E4D4F] selection:text-[#F4E7C8] ${isHindi ? 'font-hindi' : ''}`}
        style={
          palette.primary
            ? {
                backgroundImage: `linear-gradient(180deg, ${palette.primary} 0%, ${palette.bg || '#051617'} 100%)`,
              }
            : undefined
        }
      >
        {/* Lazy Audio Element (never autoplays before guest tap) */}
        {resolvedAudioUrl && !hasNoMusic && (
          <audio
            ref={audioRef}
            src={resolvedAudioUrl}
            preload="none"
            loop
            muted={isMuted}
            onError={() => setAudioUnavailable(true)}
            onEnded={() => setIsPlaying(false)}
            className="hidden"
          />
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 1 – COVER / OPENING SCREEN (PDF Page 1)                   */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <section
          id="section-cover"
          aria-label="Cover Opening Screen"
          className="relative mx-auto w-full max-w-[560px]"
        >
          <DepthParallaxFrame className="rounded-2xl" sheenColor="rgba(212, 175, 55, 0.2)">
            <div
              className="relative w-full aspect-[5/7] overflow-hidden rounded-2xl border border-[#D4AF37]/65 bg-[#08383A] shadow-[0_28px_80px_rgba(0,0,0,0.6)]"
              style={{ containerType: 'inline-size' }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/templates/mor-pankh/page-01.webp"
                alt="Mor Pankh royal wedding cover artwork"
                loading="eager"
                className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
              />

              {/* Dynamic Center Overlay inside cleaned Emerald Arch */}
              <div
                ref={heroOverlayRef}
                className="relative z-10 flex h-full w-full flex-col items-center text-center"
                style={{ paddingTop: '29.2%' }}
              >
                {guestName && (
                  <div className="mor-hero-stagger mb-[1.2cqw] inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/75 bg-[#052324]/85 px-3 py-0.5 text-[11px] sm:text-xs font-medium tracking-wider text-[#F4E7C8] shadow">
                    <Sparkles size={11} className="text-[#D4AF37]" />
                    <span>{isHindi ? `प्रिय ${guestName}` : `Dear ${guestName}`}</span>
                  </div>
                )}

                <div className="w-[54%] flex flex-col items-center">
                  <h1
                    className={`mor-hero-stagger font-semibold tracking-wide text-[#F4E4BE] leading-[1.06] drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)] ${isHindi ? 'font-hindi' : 'font-serif'}`}
                    style={{ fontSize: 'clamp(22px, 7.6cqw, 44px)' }}
                  >
                    {displayGroom}
                  </h1>

                  <div className="mor-hero-stagger my-[0.9cqw] flex w-full max-w-[36cqw] items-center justify-center gap-2">
                    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D4AF37]/80 to-[#D4AF37]" />
                    <span
                      className={`${isHindi ? 'font-hindi' : 'font-script'} text-[#F0DBA8]`}
                      style={{ fontSize: 'clamp(16px, 4.6cqw, 26px)' }}
                    >
                      {isHindi ? 'संग' : 'weds'}
                    </span>
                    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D4AF37]/80 to-[#D4AF37]" />
                  </div>

                  <h2
                    className={`mor-hero-stagger font-semibold tracking-wide text-[#F4E4BE] leading-[1.06] drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)] ${isHindi ? 'font-hindi' : 'font-serif'}`}
                    style={{ fontSize: 'clamp(22px, 7.6cqw, 44px)' }}
                  >
                    {displayBride}
                  </h2>

                  <div className="mor-hero-stagger my-[1.4cqw] flex w-[34cqw] items-center justify-center gap-2">
                    <span className="h-px flex-1 bg-[#D4AF37]/60" />
                    <LotusFlower className="h-[3.2cqw] w-[4.4cqw]" variant="magenta" />
                    <span className="h-px flex-1 bg-[#D4AF37]/60" />
                  </div>

                  <p
                    className="mor-hero-stagger font-serif font-medium tracking-[0.12em] text-[#EBD7AA]"
                    style={{ fontSize: 'clamp(14px, 3.8cqw, 22px)' }}
                  >
                    {isHindi ? 'मोरपंख विवाह' : details.invitationTitle}
                  </p>

                  <div className="mor-hero-stagger my-[1cqw] h-px w-[24cqw] bg-[#D4AF37]/55" />

                  <p
                    className="mor-hero-stagger font-serif font-semibold tracking-[0.22em] text-[#FAF5E8]"
                    style={{ fontSize: 'clamp(14px, 3.5cqw, 21px)' }}
                  >
                    {dotDateDisplay}
                  </p>
                  <p
                    className={`mor-hero-stagger mt-[0.5cqw] text-[#E3D3AE] leading-snug line-clamp-2 max-w-[44cqw] ${isHindi ? 'font-hindi' : 'font-body'}`}
                    style={{ fontSize: 'clamp(11px, 2.3cqw, 15px)' }}
                  >
                    {displayVenue}
                  </p>
                </div>
              </div>
            </div>
          </DepthParallaxFrame>

          {/* Open Invitation CTA anchored right beneath the palace frame for unobstructed art viewing */}
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={handleOpenInvitation}
              className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-[#F5E5BC]/80 bg-gradient-to-r from-[#D4AF37] via-[#C8A253] to-[#A98234] px-7 py-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#072627] shadow-[0_10px_28px_rgba(0,0,0,0.4)] transition hover:brightness-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5E5BC]"
              style={palette.accent ? { background: palette.accent, color: '#072627' } : undefined}
            >
              <span>
                {hasOpened
                  ? (isHindi ? 'निमंत्रण खुला · आगे देखें ↓' : 'Invitation Opened · Continue ↓')
                  : (isHindi ? 'निमंत्रण खोलें' : 'Open Invitation')}
              </span>
            </button>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 2 – WEDDING INVITATION (PDF Page 2)                       */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <div ref={section2Ref}>
          <PdfPageSheet
            id="section-invitation"
            ariaLabel="Wedding Invitation"
            pageImage="/templates/mor-pankh/page-02.webp"
          >
            <div
              className="mx-auto flex h-full w-[58%] flex-col items-center text-center"
              style={{ paddingTop: '18.2%' }}
            >
              <p
                className="font-hindi font-medium text-[#0E4D4F]"
                style={{ fontSize: 'clamp(15px, 3.9cqw, 23px)' }}
              >
                {displayShloka}
              </p>

              <p
                className={`mt-[2.2cqw] text-[#3D352E] leading-snug max-w-[44cqw] ${isHindi ? 'font-hindi' : 'font-body'}`}
                style={{ fontSize: 'clamp(11px, 2.55cqw, 16px)' }}
              >
                {isHindi
                  ? 'हर्षोल्लास के साथ हम आपको इस पावन विवाह उत्सव में आमंत्रित करते हैं'
                  : 'With joyful hearts, we invite you to celebrate the wedding of'}
              </p>

              <div className="my-[2.4cqw] flex flex-col items-center w-full">
                <h3
                  className={`font-semibold text-[#0E4D4F] leading-tight ${isHindi ? 'font-hindi' : 'font-serif'}`}
                  style={{ fontSize: 'clamp(22px, 6.8cqw, 40px)' }}
                >
                  {displayGroom}
                </h3>

                <div className="my-[1cqw] flex w-[38cqw] items-center justify-center gap-2">
                  <span className="h-px flex-1 bg-[#B69A70]/80" />
                  <span
                    className={`font-semibold text-[#8E6F3E] ${isHindi ? 'font-hindi' : 'font-serif'}`}
                    style={{ fontSize: 'clamp(15px, 4.2cqw, 24px)' }}
                  >
                    {isHindi ? 'संग' : 'weds'}
                  </span>
                  <span className="h-px flex-1 bg-[#B69A70]/80" />
                </div>

                <h3
                  className={`font-semibold text-[#0E4D4F] leading-tight ${isHindi ? 'font-hindi' : 'font-serif'}`}
                  style={{ fontSize: 'clamp(22px, 6.8cqw, 40px)' }}
                >
                  {displayBride}
                </h3>
              </div>

              <p
                className={`text-[#3D352E] leading-relaxed line-clamp-5 max-w-[48cqw] ${isHindi ? 'font-hindi' : 'font-body'}`}
                style={{ fontSize: 'clamp(11px, 2.4cqw, 15.5px)' }}
              >
                {displayFamilyNote}
              </p>
            </div>
          </PdfPageSheet>
        </div>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 3 – GROOM'S FAMILY (PDF Page 3)                           */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <PdfPageSheet
          id="section-groom-family"
          ariaLabel="The Groom's Family"
          pageImage="/templates/mor-pankh/page-03.webp"
          behindImage={
            <div
              className="absolute left-1/2 top-[38.8%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-[#DFDDD6] flex flex-col items-center justify-center text-center"
              style={{ width: '41%', aspectRatio: '1 / 1' }}
            >
              {details.groomPhoto ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={details.groomPhoto}
                  alt={`${details.groomFullName} portrait`}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-[#0E4D4F] p-2">
                  <Camera className="w-[7cqw] h-[7cqw] opacity-75 mb-1" />
                  <span
                    className="font-serif font-medium"
                    style={{ fontSize: 'clamp(11px, 2.8cqw, 16px)' }}
                  >
                    Groom&apos;s Photo
                  </span>
                </div>
              )}
            </div>
          }
        >
          {/* Groom Name */}
          <div
            className="absolute left-[18%] right-[18%] flex items-center justify-center text-center"
            style={{ top: '56.2%', height: '6.4%' }}
          >
            <h3
              className="font-serif font-bold text-[#0E4D4F] truncate max-w-full"
              style={{ fontSize: 'clamp(16px, 4.8cqw, 28px)' }}
            >
              {details.groomFullName}
            </h3>
          </div>

          {/* Son of Parents */}
          <div
            className="absolute left-[24%] right-[24%] flex flex-col items-center justify-center text-center leading-tight"
            style={{ top: '64.6%', height: '8.2%' }}
          >
            <span
              className="font-serif font-semibold text-[#0E4D4F]"
              style={{ fontSize: 'clamp(11px, 2.4cqw, 15px)' }}
            >
              son of
            </span>
            <p
              className="mt-0.5 font-serif font-medium text-[#2F2925] line-clamp-2"
              style={{ fontSize: 'clamp(11px, 2.35cqw, 15px)' }}
            >
              {details.groomParents}
            </p>
          </div>

          {/* Grandson of Grandparents */}
          <div
            className="absolute left-[27%] right-[27%] flex flex-col items-center justify-center text-center leading-tight"
            style={{ top: '76.2%', height: '10.6%' }}
          >
            <span
              className="font-serif font-semibold text-[#0E4D4F]"
              style={{ fontSize: 'clamp(11px, 2.4cqw, 15px)' }}
            >
              grandson of
            </span>
            <p
              className="mt-0.5 font-serif text-[#3D352E] line-clamp-3"
              style={{ fontSize: 'clamp(10.5px, 2.2cqw, 14px)' }}
            >
              {details.groomGrandparents}
            </p>
          </div>
        </PdfPageSheet>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 4 – BRIDE'S FAMILY (PDF Page 4)                           */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <PdfPageSheet
          id="section-bride-family"
          ariaLabel="The Bride's Family"
          pageImage="/templates/mor-pankh/page-04.webp"
          behindImage={
            <div
              className="absolute left-1/2 top-[29.7%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-[#F5ECE8] flex flex-col items-center justify-center text-center"
              style={{ width: '38%', height: '28%' }}
            >
              {details.bridePhoto ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={details.bridePhoto}
                  alt={`${details.brideFullName} portrait`}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span
                  className="font-script text-[#0E4D4F]"
                  style={{ fontSize: 'clamp(14px, 3.6cqw, 22px)' }}
                >
                  Bride&apos;s Photo
                </span>
              )}
            </div>
          }
        >
          {/* Bride Name */}
          <div
            className="absolute left-[14%] right-[14%] flex items-center justify-center text-center"
            style={{ top: '49.2%', height: '6.2%' }}
          >
            <h3
              className="font-serif font-bold text-[#0E4D4F] truncate max-w-full"
              style={{ fontSize: 'clamp(16px, 4.8cqw, 28px)' }}
            >
              {details.brideFullName}
            </h3>
          </div>

          {/* Daughter of Parents */}
          <div
            className="absolute left-[24%] right-[24%] flex flex-col items-center justify-center text-center leading-tight"
            style={{ top: '60.0%', height: '9.0%' }}
          >
            <span
              className="font-serif font-semibold text-[#0E4D4F]"
              style={{ fontSize: 'clamp(11px, 2.4cqw, 15px)' }}
            >
              daughter of
            </span>
            <p
              className="mt-0.5 font-serif font-medium text-[#2F2925] line-clamp-2"
              style={{ fontSize: 'clamp(11px, 2.35cqw, 15px)' }}
            >
              {details.brideParents}
            </p>
          </div>

          {/* Granddaughter of Grandparents */}
          <div
            className="absolute left-[27%] right-[27%] flex flex-col items-center justify-center text-center leading-tight"
            style={{ top: '73.2%', height: '10.0%' }}
          >
            <span
              className="font-serif font-semibold text-[#0E4D4F]"
              style={{ fontSize: 'clamp(11px, 2.4cqw, 15px)' }}
            >
              granddaughter of
            </span>
            <p
              className="mt-0.5 font-serif text-[#3D352E] line-clamp-3"
              style={{ fontSize: 'clamp(10.5px, 2.2cqw, 14px)' }}
            >
              {details.brideGrandparents}
            </p>
          </div>
        </PdfPageSheet>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 5 – OUR STORY / PHOTO GALLERY (PDF Page 5)                */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <section id="section-gallery" aria-label="Our Story Gallery" className="space-y-4">
          <PdfPageSheet
            pageImage="/templates/mor-pankh/page-05.webp"
            behindImage={
              <>
                {[
                  { idx: 0, left: '8%', top: '33%', width: '28%', height: '23%' },
                  { idx: 1, left: '64%', top: '33%', width: '28%', height: '23%' },
                  { idx: 2, left: '35.5%', top: '54%', width: '29%', height: '23.5%' },
                ].map((slot) => {
                  const photoUrl = galleryPhotos[slot.idx];
                  return (
                    <div
                      key={slot.idx}
                      className="absolute overflow-hidden bg-[#D5D7D8] flex flex-col items-center justify-center text-center"
                      style={{
                        left: slot.left,
                        top: slot.top,
                        width: slot.width,
                        height: slot.height,
                      }}
                    >
                      {photoUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={photoUrl}
                          alt={`${groom} & ${bride} — ${captions[slot.idx] || 'Wedding moment'}`}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-[#5D6666] px-2 pt-3">
                          <Camera className="w-[5.5cqw] h-[5.5cqw] opacity-65 mb-0.5" />
                          <span
                            className="font-body leading-tight"
                            style={{ fontSize: 'clamp(9.5px, 2.1cqw, 13px)' }}
                          >
                            Your photo here
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            }
          >
            {/* Dynamic Story Subtitle */}
            <div
              className="absolute left-[22%] right-[22%] flex items-center justify-center text-center"
              style={{ top: '25.8%', height: '4%' }}
            >
              <p
                className="font-body text-[#3D352E] truncate"
                style={{ fontSize: 'clamp(11px, 2.35cqw, 15px)' }}
              >
                {details.storySubtitle}
              </p>
            </div>

            {/* Dynamic Captions under 3 Peacock Feather Frames */}
            <div
              className="absolute left-[6%] w-[29%] flex items-center justify-center text-center"
              style={{ top: '56.8%', height: '4.5%' }}
            >
              <span
                className="font-serif font-semibold text-[#0E4D4F] truncate"
                style={{ fontSize: 'clamp(11px, 2.5cqw, 15px)' }}
              >
                {captions[0] || '#TheWeddingStory'}
              </span>
            </div>

            <div
              className="absolute left-[65%] w-[29%] flex items-center justify-center text-center"
              style={{ top: '56.8%', height: '4.5%' }}
            >
              <span
                className="font-serif font-semibold text-[#0E4D4F] truncate"
                style={{ fontSize: 'clamp(11px, 2.5cqw, 15px)' }}
              >
                {captions[1] || '#Adventures'}
              </span>
            </div>

            <div
              className="absolute left-[36%] w-[28%] flex items-center justify-center text-center"
              style={{ top: '78.0%', height: '4.5%' }}
            >
              <span
                className="font-serif font-semibold text-[#0E4D4F] truncate"
                style={{ fontSize: 'clamp(11px, 2.5cqw, 15px)' }}
              >
                {captions[2] || '#Forever'}
              </span>
            </div>
          </PdfPageSheet>

          {/* Extra Photos (> 3 uploads) Extension */}
          {galleryPhotos.length > 3 && (
            <div className="mx-auto max-w-[560px] rounded-2xl border border-[#C8A253]/70 bg-[#FAF5EA] p-4 shadow-xl">
              <p className="mb-3 text-center font-serif text-xs uppercase tracking-[0.22em] text-[#0E4D4F]">
                More Cherished Moments
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {galleryPhotos.slice(3).map((extraUrl, idx) => (
                  <div
                    key={idx}
                    className="aspect-square overflow-hidden rounded-xl border border-[#C8A253]/70 bg-[#EDE6D7]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={extraUrl}
                      alt={`${groom} & ${bride} gallery moment ${idx + 4}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 6 – THE CELEBRATIONS: HALDI & SANGEET (PDF Page 6)        */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <section id="section-haldi-sangeet" aria-label="Haldi and Sangeet Celebrations">
          {/* Tablet & Desktop: Exact Full 2-Column PDF Spread */}
          <div className="hidden sm:block">
            <PdfPageSheet
              pageImage="/templates/mor-pankh/page-06.webp"
              maxWidthClass="max-w-[620px]"
            >
              {[
                { event: haldiEvent, left: '7.5%', width: '38%', defaultTagline: 'A SPLASH OF LOVE · A BRIGHTER TOMORROW' },
                { event: sangeetEvent, left: '54.5%', width: '38%', defaultTagline: 'MUSIC BRINGS US CLOSER' },
              ].map(({ event, left, width, defaultTagline }, idx) => (
                <div
                  key={idx}
                  className="absolute flex flex-col items-center text-center"
                  style={{ left, width, top: '30.8%', height: '31.5%' }}
                >
                  <h3
                    className={`font-bold text-[#0E4D4F] leading-tight ${isHindi ? 'font-hindi' : 'font-serif'}`}
                    style={{ fontSize: 'clamp(18px, 4.8cqw, 30px)' }}
                  >
                    {eventDisplayName(event)}
                  </h3>
                  <p
                    className="mt-[0.8cqw] font-serif uppercase tracking-[0.14em] text-[#5B4938] leading-snug line-clamp-2 max-w-[92%]"
                    style={{ fontSize: 'clamp(10px, 1.85cqw, 12.5px)' }}
                  >
                    {event.tagline || defaultTagline}
                  </p>

                  <div className="mt-[1.8cqw] w-full space-y-[1.1cqw] px-1 text-left">
                    {[
                      { icon: Calendar, label: 'Date', value: event.date },
                      { icon: Clock, label: 'Time', value: event.time },
                      { icon: MapPin, label: 'Venue', value: event.venue },
                      { icon: Shirt, label: 'Dress Code', value: event.dressCode },
                    ].map((row) => {
                      const IconComp = row.icon;
                      return (
                        <div key={row.label} className="flex items-start gap-1.5 leading-snug">
                          <IconComp size={14} className="mt-0.5 shrink-0 text-[#9B7D49]" />
                          <div style={{ fontSize: 'clamp(10.5px, 1.95cqw, 13px)' }} className="min-w-0">
                            <span className="font-serif font-bold text-[#0E4D4F]">{row.label}: </span>
                            <span className="font-body text-[#3D342E]">{row.value || 'TBA'}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </PdfPageSheet>
          </div>

          {/* Mobile (< 640px): Readable Full-Width Stacked Ivory Arches with Extracted Haldi/Sangeet Art */}
          <div className="sm:hidden mx-auto max-w-[560px] rounded-2xl border border-[#D4AF37]/50 bg-[#0A474A] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.5)] space-y-5">
            <div className="text-center pt-2">
              <p className="font-serif text-xs uppercase tracking-[0.26em] text-[#E3D3AE]">
                The Celebrations
              </p>
              <LotusDivider className="my-2 max-w-[200px]" variant="magenta" light />
              <p className="font-script text-sm tracking-widest text-[#E3D3AE]">
                Love · Music · Tradition · Together
              </p>
            </div>

            {[
              { event: haldiEvent, art: '/templates/mor-pankh/haldi-art.webp', alt: 'Haldi bowls with marigolds' },
              { event: sangeetEvent, art: '/templates/mor-pankh/sangeet-art.webp', alt: 'Ornate Sangeet dholak' },
            ].map(({ event, art, alt }, idx) => (
              <div
                key={idx}
                className="overflow-hidden border-2 border-[#C8A253] bg-[#FAF5EA] px-5 pt-8 pb-5 text-center shadow-lg"
                style={{ borderRadius: '150px 150px 20px 20px / 70px 70px 20px 20px' }}
              >
                <LotusFlower className="mx-auto h-8 w-12 mb-1" variant={idx === 0 ? 'magenta' : 'teal'} />
                <h3 className={`text-3xl font-bold text-[#0E4D4F] ${isHindi ? 'font-hindi' : 'font-serif'}`}>{eventDisplayName(event)}</h3>
                <p className="mt-1 font-serif text-xs uppercase tracking-[0.16em] text-[#6D532B]">
                  {event.tagline}
                </p>

                <div className="mt-4 space-y-2.5 text-left border-t border-[#C8A253]/40 pt-4 text-[15px]">
                  {[
                    { icon: Calendar, label: 'Date', value: event.date },
                    { icon: Clock, label: 'Time', value: event.time },
                    { icon: MapPin, label: 'Venue', value: event.venue },
                    { icon: Shirt, label: 'Dress Code', value: event.dressCode },
                  ].map((row) => {
                    const IconComp = row.icon;
                    return (
                      <div key={row.label} className="flex items-start gap-2.5">
                        <IconComp size={16} className="mt-1 shrink-0 text-[#9B7D49]" />
                        <div>
                          <span className="font-serif font-bold text-[#0E4D4F]">{row.label}: </span>
                          <span className="font-body text-[#3D342E]">{row.value || 'TBA'}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={art} alt={alt} loading="lazy" className="mx-auto mt-4 h-28 w-auto object-contain" />
              </div>
            ))}
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 7 – VIVAAH / PHERE & RECEPTION (PDF Page 7)               */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <section id="section-vivaah-reception" aria-label="Vivaah and Reception">
          {/* Tablet & Desktop: Exact Full 4-Column Wide Arches from PDF Page 7 */}
          <div className="hidden sm:block">
            <PdfPageSheet
              pageImage="/templates/mor-pankh/page-07.webp"
              maxWidthClass="max-w-[620px]"
            >
              {[
                {
                  event: vivaahEvent,
                  top: '22.8%',
                  height: '21.5%',
                  fallbackTagline: 'TWO SOULS · SEVEN PROMISES · A LIFETIME TOGETHER',
                },
                {
                  event: receptionEvent,
                  top: '63.4%',
                  height: '20.5%',
                  fallbackTagline: 'GOOD FOOD · GREAT COMPANY · A BRIGHTER TOMORROW',
                },
              ].map(({ event, top, height, fallbackTagline }, idx) => (
                <div
                  key={idx}
                  className="absolute left-[15.5%] right-[15.5%] flex flex-col items-center text-center"
                  style={{ top, height }}
                >
                  <h3
                    className={`font-bold text-[#0E4D4F] leading-tight ${isHindi ? 'font-hindi' : 'font-serif'}`}
                    style={{ fontSize: 'clamp(18px, 4.4cqw, 28px)' }}
                  >
                    {eventDisplayName(event)}
                  </h3>
                  <p
                    className="mt-[0.5cqw] font-serif uppercase tracking-[0.14em] text-[#5B4938]"
                    style={{ fontSize: 'clamp(9.5px, 1.75cqw, 11.5px)' }}
                  >
                    {event.tagline || fallbackTagline}
                  </p>

                  <div className="mt-[1.6cqw] grid w-full grid-cols-4 divide-x divide-[#C8A253]/50 text-center">
                    {[
                      { icon: Calendar, label: 'DATE', value: event.date },
                      { icon: Clock, label: 'TIME', value: event.time },
                      { icon: MapPin, label: 'VENUE', value: event.venue },
                      { icon: Shirt, label: 'DRESS CODE', value: event.dressCode },
                    ].map((col) => {
                      const IconComp = col.icon;
                      return (
                        <div key={col.label} className="px-1.5 flex flex-col items-center">
                          <IconComp size={15} className="text-[#9B7D49] mb-1" />
                          <span
                            className="font-serif font-bold tracking-wider text-[#0E4D4F]"
                            style={{ fontSize: 'clamp(9.5px, 1.7cqw, 11px)' }}
                          >
                            {col.label}
                          </span>
                          <span
                            className="mt-0.5 font-body text-[#3D342E] leading-tight line-clamp-3"
                            style={{ fontSize: 'clamp(10px, 1.8cqw, 12px)' }}
                          >
                            {col.value || 'TBA'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </PdfPageSheet>
          </div>

          {/* Mobile (< 640px): Clean Readable Celebration Cards */}
          <div className="sm:hidden mx-auto max-w-[560px] rounded-2xl border border-[#D4AF37]/50 bg-[#0A474A] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.5)] space-y-5">
            {[vivaahEvent, receptionEvent].map((event, idx) => (
              <div
                key={idx}
                className="relative overflow-hidden border-2 border-[#C8A253] bg-[#FAF5EA] px-5 pt-8 pb-6 text-center shadow-lg"
                style={{ borderRadius: '120px 120px 22px 22px / 55px 55px 22px 22px' }}
              >
                <LotusFlower className="mx-auto h-9 w-12 mb-1" variant={idx === 0 ? 'magenta' : 'teal'} />
                <h3 className={`text-3xl font-bold text-[#0E4D4F] ${isHindi ? 'font-hindi' : 'font-serif'}`}>{eventDisplayName(event)}</h3>
                <p className="mt-1 font-serif text-xs uppercase tracking-[0.16em] text-[#6D532B]">
                  {event.tagline}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#C8A253]/45 pt-4 text-center">
                  {[
                    { icon: Calendar, label: 'DATE', value: event.date },
                    { icon: Clock, label: 'TIME', value: event.time },
                    { icon: MapPin, label: 'VENUE', value: event.venue },
                    { icon: Shirt, label: 'DRESS CODE', value: event.dressCode },
                  ].map((col) => {
                    const IconComp = col.icon;
                    return (
                      <div key={col.label} className="flex flex-col items-center px-1">
                        <IconComp size={16} className="text-[#9E2A5B] mb-1" />
                        <span className="font-serif text-xs font-bold tracking-wider text-[#0E4D4F]">
                          {col.label}
                        </span>
                        <span className="mt-0.5 font-body text-[15px] text-[#3D342E] leading-snug">
                          {col.value || 'TBA'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 8 – VENUE & JOURNEY (Expandable PDF Page 8 Scroll)        */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <motion.section
          id="section-venue"
          aria-label="Venue and Journey"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.55 }}
          className="relative mx-auto w-full max-w-[560px] overflow-hidden rounded-2xl border border-[#D4AF37]/50 bg-[#F7F1E2] shadow-[0_26px_70px_rgba(3,18,19,0.55)]"
        >
          {/* Top Genuine Arch & "VENUE & JOURNEY" Calligraphy */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/templates/mor-pankh/page-08-top.webp"
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="block w-full h-auto select-none"
          />

          {/* Seamless Expanding Side-Pillar Middle */}
          <div
            className="px-8 sm:px-14 pt-2 pb-4 text-center"
            style={{
              backgroundImage: "url('/templates/mor-pankh/page-08-mid.webp')",
              backgroundRepeat: 'repeat-y',
              backgroundSize: '100% auto',
            }}
          >
            {/* Notched Map / Venue Photo Card */}
            <div className="mx-auto max-w-md rounded-xl border-2 border-[#C8A253] bg-[#EAE7DC] p-3 shadow-inner">
              {details.venuePhoto ? (
                <div className="aspect-[16/9] overflow-hidden rounded-lg border border-[#C8A253]/60">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={details.venuePhoto}
                    alt={venueName}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-lg bg-[#E4E3D8] py-7 px-4 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0E4D4F] text-[#E3D3AE] shadow">
                    <MapPin size={20} />
                  </div>
                  <p className="mt-2 font-serif text-xs uppercase tracking-[0.2em] text-[#0E4D4F]">
                    Royal Wedding Destination
                  </p>
                </div>
              )}

              <a
                href={resolvedMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#0E4D4F] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] shadow-md transition hover:bg-[#093839] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A70]"
              >
                <MapPin size={14} className="text-[#E3D3AE]" />
                <span>{isHindi ? 'दिशा-निर्देश देखें' : 'Get Directions'}</span>
                <ExternalLink size={12} />
              </a>
            </div>

            {/* Venue Title & Full Address */}
            <div className="mt-5">
              <div className="flex items-center justify-center gap-3">
                <span className="h-px w-12 bg-[#C8A253]/80" />
                <span className="font-serif text-sm font-bold uppercase tracking-[0.24em] text-[#0E4D4F]">
                  {isHindi ? 'विवाह स्थल' : 'Venue'}
                </span>
                <span className="h-px w-12 bg-[#C8A253]/80" />
              </div>
              <h3 className={`mt-2 text-2xl font-semibold text-[#0E4D4F] ${isHindi ? 'font-hindi' : 'font-serif'}`}>{displayVenue}</h3>
              <p className="mt-1 font-body text-[15px] text-[#4E4239] leading-relaxed max-w-md mx-auto">
                {venueAddress}
              </p>
            </div>

            {/* Travel & Stay Two-Column Grid */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5 border-t border-[#C8A253]/45 pt-5 text-left">
              <div className="space-y-2.5 sm:pr-4 sm:border-r sm:border-[#C8A253]/40">
                <div className="flex items-center gap-2 text-[#0E4D4F]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0E4D4F] text-[#E3D3AE]">
                    <Car size={14} />
                  </span>
                  <h4 className="font-serif text-base font-bold uppercase tracking-wider">Travel</h4>
                </div>
                <p className="font-body text-[15px] text-[#3D342E]">
                  <Plane size={14} className="inline mr-1.5 text-[#8E6F3E]" />
                  <strong>By Air:</strong> {details.travelInfo?.byAir}
                </p>
                <p className="font-body text-[15px] text-[#3D342E]">
                  <TrainFront size={14} className="inline mr-1.5 text-[#8E6F3E]" />
                  <strong>By Train:</strong> {details.travelInfo?.byTrain}
                </p>
                <p className="font-body text-[15px] text-[#3D342E]">
                  <Car size={14} className="inline mr-1.5 text-[#8E6F3E]" />
                  <strong>By Road:</strong> {details.travelInfo?.byRoad}
                </p>
              </div>

              <div className="space-y-2.5 sm:pl-2">
                <div className="flex items-center gap-2 text-[#0E4D4F]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0E4D4F] text-[#E3D3AE]">
                    <BedDouble size={14} />
                  </span>
                  <h4 className="font-serif text-base font-bold uppercase tracking-wider">Stay</h4>
                </div>
                <p className="font-body text-[15px] text-[#3D342E]">
                  <strong>Recommended Hotels:</strong> {details.stayInfo?.recommended}
                </p>
                <p className="font-body text-[15px] text-[#3D342E]">
                  <strong>Other Options:</strong> {details.stayInfo?.other}
                </p>
              </div>
            </div>
          </div>

          {/* Genuine Bottom Peacocks & Contact Link */}
          <div className="relative w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/templates/mor-pankh/page-08-bottom.webp"
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="block w-full h-auto select-none"
            />
            <div className="absolute inset-x-0 top-[26%] flex justify-center px-6">
              <a
                href={cleanPhoneHref}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#FAF5EA]/90 px-4 py-1 font-serif text-sm sm:text-base font-semibold text-[#0E4D4F] hover:underline shadow-2xs"
              >
                <Phone size={14} className="text-[#8E6F3E]" />
                <span>Contact: {details.contactNumber}</span>
              </a>
            </div>
          </div>
        </motion.section>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 9 – WITH BEST COMPLIMENTS FROM (PDF Page 9)               */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <PdfPageSheet
          id="section-compliments"
          ariaLabel="With Best Compliments From"
          pageImage="/templates/mor-pankh/page-09.webp"
        >
          {[
            { idx: 0, left: '8.5%', top: '41.0%', width: '40.5%', height: '10.5%' },
            { idx: 1, left: '51.0%', top: '41.0%', width: '40.5%', height: '10.5%' },
            { idx: 2, left: '8.5%', top: '61.8%', width: '40.5%', height: '10.5%' },
            { idx: 3, left: '51.0%', top: '61.8%', width: '40.5%', height: '10.5%' },
          ].map(({ idx, left, top, width, height }) => {
            const item = (details.compliments || [])[idx] || {
              familyName: 'Family Name',
              relationship: 'With Warm Wishes',
            };
            return (
              <div
                key={idx}
                className="absolute flex flex-col items-center justify-center text-center px-1"
                style={{ left, top, width, height }}
              >
                <h3
                  className="font-serif font-semibold text-[#0E4D4F] leading-tight line-clamp-1"
                  style={{ fontSize: 'clamp(14px, 3.6cqw, 22px)' }}
                >
                  {item.familyName}
                </h3>
                <p
                  className="mt-0.5 font-script text-[#3D352E] line-clamp-1"
                  style={{ fontSize: 'clamp(11px, 2.35cqw, 15px)' }}
                >
                  {item.relationship}
                </p>
              </div>
            );
          })}
        </PdfPageSheet>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 10 – A NOTE FROM US (PDF Page 10)                         */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <PdfPageSheet
          id="section-note"
          ariaLabel="A Note From Us"
          pageImage="/templates/mor-pankh/page-10.webp"
        >
          <div
            className="mx-auto flex h-full w-[64%] flex-col items-center justify-between text-center"
            style={{ paddingTop: '32.2%', paddingBottom: '26.5%' }}
          >
            <div className="space-y-[2.2cqw] font-body text-[#3D342E] leading-relaxed">
              {String(details.personalNote || '')
                .split(/\n\n+/)
                .filter(Boolean)
                .slice(0, 3)
                .map((para, i) => (
                  <p
                    key={i}
                    className="line-clamp-4"
                    style={{ fontSize: 'clamp(11px, 2.35cqw, 15px)' }}
                  >
                    {para}
                  </p>
                ))}
            </div>

            <p
              className={`${isHindi ? 'font-hindi' : 'font-script'} text-[#0E4D4F]`}
              style={{ fontSize: 'clamp(18px, 4.8cqw, 28px)' }}
            >
              {displayGroom} <span className="font-serif text-[0.65em] text-[#B69A70] mx-1">{isHindi ? 'और' : 'and'}</span>{' '}
              {displayBride}
            </p>
          </div>
        </PdfPageSheet>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 11 – RSVP (Expandable PDF Page 11 Scroll)                 */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <motion.section
          id="section-rsvp"
          aria-label="RSVP"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.55 }}
          className="relative mx-auto w-full max-w-[560px] overflow-hidden rounded-2xl border border-[#D4AF37]/50 bg-[#F7F1E2] shadow-[0_26px_70px_rgba(3,18,19,0.55)]"
        >
          {/* Genuine PDF Page 11 Top Header Arch */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/templates/mor-pankh/page-11-top.webp"
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="block w-full h-auto select-none"
          />

          {/* Seamless Side-Pillar Stretching Container for Live RSVP Form */}
          <div
            className="px-8 sm:px-14 pt-2 pb-4"
            style={{
              backgroundImage: "url('/templates/mor-pankh/page-11-mid.webp')",
              backgroundRepeat: 'repeat-y',
              backgroundSize: '100% auto',
            }}
          >
            {rsvpComponent ? (
              <div>{rsvpComponent}</div>
            ) : (
              <PreviewRsvpForm
                events={events}
                rsvpDeadline={details.rsvpDeadline || '30 November 2026'}
                icsHref={icsHref}
                gcalHref={gcalHref}
              />
            )}
          </div>

          {/* Genuine PDF Page 11 Peacocks & Lotus Footer with Reply-by Date */}
          <div className="relative w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/templates/mor-pankh/page-11-bottom.webp"
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="block w-full h-auto select-none"
            />
            <div className="absolute inset-x-0 top-[14%] flex flex-col items-center text-center px-6">
              <span className="font-serif text-xs sm:text-sm font-bold text-[#0E4D4F]">
                Please reply by
              </span>
              <span className="font-script text-lg sm:text-2xl text-[#0E4D4F] mt-0.5">
                {details.rsvpDeadline || '30 November 2026'}
              </span>
            </div>
          </div>
        </motion.section>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 12 – FINAL GREETING (PDF Page 12)                         */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <section
          id="section-final-greeting"
          aria-label="Final Greeting"
          className="pb-20"
        >
          <PdfPageSheet pageImage="/templates/mor-pankh/page-12.webp">
            {/* Upper Box: Hashtag, Instagram, Phone, Calendar */}
            <div
              className="absolute left-[20%] right-[20%] flex flex-col items-center justify-center text-center"
              style={{ top: '44.8%', height: '19.8%' }}
            >
              <p
                className="font-script text-[#0E4D4F] break-words leading-tight"
                style={{ fontSize: 'clamp(16px, 4.4cqw, 26px)' }}
              >
                {details.hashtag}
              </p>

              <div
                className="mt-[1.4cqw] space-y-[0.7cqw] text-[#3D352E]"
                style={{ fontSize: 'clamp(11px, 2.35cqw, 15px)' }}
              >
                {details.instagram && (
                  <div>
                    <a
                      href={instagramHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-6 items-center gap-1.5 py-0.5 font-body font-medium text-[#0E4D4F] hover:underline"
                    >
                      <Instagram size={13} className="text-[#9E2A5B]" />
                      <span>Instagram: {details.instagram}</span>
                    </a>
                  </div>
                )}

                {details.contactNumber && (
                  <div>
                    <a
                      href={cleanPhoneHref}
                      className="inline-flex min-h-6 items-center gap-1.5 py-0.5 font-body font-medium text-[#0E4D4F] hover:underline"
                    >
                      <Phone size={12} className="text-[#8E6F3E]" />
                      <span>Phone: {details.contactNumber}</span>
                    </a>
                  </div>
                )}
              </div>

              <div className="mt-[1.5cqw] flex flex-wrap items-center justify-center gap-1.5">
                <a
                  href={icsHref}
                  download={slug ? undefined : 'morpankh-wedding.ics'}
                  className="inline-flex items-center gap-1 rounded-full bg-[#0E4D4F] px-3 py-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-[#FAF7F2] shadow hover:bg-[#093839]"
                >
                  <Download size={11} />
                  <span>.ics</span>
                </a>
                <a
                  href={gcalHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[#0E4D4F] bg-white/90 px-3 py-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-[#0E4D4F] hover:bg-white"
                >
                  <Calendar size={11} />
                  <span>Google Cal</span>
                </a>
              </div>
            </div>

            {/* Lower Box Between Peacocks: Hosted With Love */}
            <div
              className="absolute left-[29%] right-[29%] flex flex-col items-center justify-center text-center"
              style={{ top: '67.5%', height: '10.0%' }}
            >
              <p
                className="font-body text-[#3D352E] leading-snug"
                style={{ fontSize: 'clamp(10.5px, 2.25cqw, 14.5px)' }}
              >
                {isHindi ? 'सप्रेम आतिथेय' : 'Hosted with love by the'}
                <br />
                <strong className="font-semibold text-[#0E4D4F]">{details.hostedBy}</strong>
              </p>
            </div>
          </PdfPageSheet>

          {isPreview && (
            <p className="mt-4 text-center text-xs uppercase tracking-[0.2em] text-[#E3D3AE]/80">
              Aahvaaan · Morpankh Vivah Interactive Preview
            </p>
          )}
        </section>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* FLOATING ROYAL MUSIC CONTROLLER (Never autoplays before tap)      */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        {resolvedAudioUrl && !hasNoMusic && (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-full border border-[#D4AF37]/75 bg-[#072B2C]/92 px-3.5 py-2 text-[#FAF7F2] shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md"
            >
              <button
                type="button"
                onClick={togglePlayPause}
                disabled={audioUnavailable}
                aria-label={isPlaying ? 'Pause wedding music' : 'Play wedding music'}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C8A253] text-[#072B2C] transition hover:brightness-105 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5E5BC]"
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
              </button>

              <div className="hidden sm:flex flex-col pr-1 max-w-[140px]">
                <span className="truncate text-xs font-semibold text-[#F4E7C8]">
                  {audioUnavailable ? 'Audio unavailable' : musicTrackTitle}
                </span>
                <span className="text-[11px] text-[#E3D3AE]/75">
                  {isPlaying ? 'Now Playing' : 'Tap to play'}
                </span>
              </div>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute wedding music' : 'Mute wedding music'}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF37]/45 text-[#E3D3AE] transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5E5BC]"
              >
                {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </MotionConfig>
  );
}

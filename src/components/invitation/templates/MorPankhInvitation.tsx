'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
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
} from 'lucide-react';
import {
  GaneshaGoldCrest,
  LotusDivider,
  GoldDotDivider,
  MorPankhFeather,
  LotusFlower,
  FacingPeacocksFooter,
  PalaceLakeBackdrop,
  HaldiArtIllustration,
  SangeetDholakIllustration,
  PortraitMedallionFrame,
  FeatherShapedGalleryFrame,
  MughalArchFrame,
  HangingTassel,
  TealLatticeWatermarkBg,
} from './mor-pankh/MorPankhArt';

type EventItem = {
  id?: string;
  name: string;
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
    time: '4:30 PM IST (Baraat) · 7:15 PM (Phere)',
    venue: 'Suryavanshi Mandap, Rambagh Palace, Jaipur',
    dressCode: 'Traditional Heritage Attire',
    description: 'Sacred Vedic chants around the holy fire as two families become one.',
  },
  {
    id: 'reception',
    name: 'Reception',
    tagline: 'GOOD FOOD · GREAT COMPANY · NEW BEGINNINGS',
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
  const query = [venueName, venueAddress].filter(Boolean).join(', ') || 'Rambagh Palace, Jaipur, Rajasthan';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function buildGoogleCalendarUrl(params: {
  title: string;
  dateStr?: string;
  venue?: string;
  description?: string;
}): string {
  const iso = params.dateStr && /^\d{4}-\d{2}-\d{2}/.test(params.dateStr)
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
  const iso = params.dateStr && /^\d{4}-\d{2}-\d{2}/.test(params.dateStr)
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
    <form onSubmit={handlePreviewSubmit} className="mx-auto max-w-md space-y-4 text-left">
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
        <p className="text-xs text-[#6B5E52]">
          Your reply is shared with the hosts only.
        </p>
      </div>
    </form>
  );
}

export default function MorPankhInvitation({
  content = {},
  guestName,
  rsvpComponent,
  isPreview = false,
}: {
  template?: unknown;
  content?: Record<string, any>;
  guestName?: string;
  rsvpComponent?: React.ReactNode;
  isPreview?: boolean;
}) {
  const groom = (content.groomName || content.groom || 'Aarav').trim() || 'Aarav';
  const bride = (content.brideName || content.bride || 'Ananya').trim() || 'Ananya';

  const details: MorPankhDetails = useMemo(() => {
    const raw = (content.morPankhDetails || content.details || {}) as MorPankhDetails;
    return {
      groomFullName: raw.groomFullName || content.groomFullName || `Chi. ${groom}`,
      brideFullName: raw.brideFullName || content.brideFullName || `Sau. Ka. ${bride}`,
      groomParents: raw.groomParents || content.groomParents || 'Sunita & Rajesh Sharma',
      brideParents: raw.brideParents || content.brideParents || 'Kavita & Vikram Mehta',
      groomGrandparents: raw.groomGrandparents || content.groomGrandparents || 'Late Smt. Kamala Devi & Shri Harihar Sharma',
      brideGrandparents: raw.brideGrandparents || content.brideGrandparents || 'Smt. Meenakshi & Shri Devendra Mehta',
      groomPhoto: raw.groomPhoto || content.groomPhoto || '',
      bridePhoto: raw.bridePhoto || content.bridePhoto || '',
      venuePhoto: raw.venuePhoto || content.venuePhoto || '',
      invitationTitle: raw.invitationTitle || content.invitationTitle || 'Morpankh Vivah',
      storySubtitle: raw.storySubtitle || content.storySubtitle || 'Three moments. A lifetime of love.',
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
        recommended: raw.stayInfo?.recommended || 'Rambagh Palace & Jai Mahal Palace (Host Blocks Available)',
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
        `As we begin this beautiful new chapter together, our hearts are filled with gratitude for every blessing, memory, and smile shared along the way.\n\nNothing would make these sacred days more luminous than celebrating surrounded by our beloved family and cherished friends.\n\nCome celebrate love, laughter, tradition, and forever with us.`,
      rsvpDeadline: raw.rsvpDeadline || '30 November 2026',
      hashtag: raw.hashtag || `#${groom.replace(/\s+/g, '')}Weds${bride.replace(/\s+/g, '')}`,
      instagram: raw.instagram || `@${groom.toLowerCase().replace(/\s+/g, '')}weds${bride.toLowerCase().replace(/\s+/g, '')}`,
      contactNumber: raw.contactNumber || '+91 98290 00108',
      hostedBy: raw.hostedBy || 'Sharma & Mehta families',
    };
  }, [content, groom, bride]);

  const rawDate = content.weddingDate || '2026-12-14';
  const dotDateDisplay = formatDotDate(content.weddingDateDisplay || rawDate);
  const venueName = content.venue || 'Rambagh Palace, Jaipur, Rajasthan';
  const venueAddress = content.address || 'Bhawani Singh Road, Rambagh, Jaipur, Rajasthan 302005';
  const resolvedMapsUrl = buildMapsUrl(content.maps_url || content.mapUrl, venueName, venueAddress);

  const familyInviteMessage =
    content.familyNote ||
    'Your presence will make our special day even more memorable. Come share the warmth, blessings, and joyous beginning of our forever.';

  // Resolve Events list cleanly
  const events: EventItem[] = useMemo(() => {
    if (Array.isArray(content.events) && content.events.length > 0) {
      return content.events.map((ev: EventItem, idx: number) => ({
        ...DEFAULT_EVENTS[idx % DEFAULT_EVENTS.length],
        ...ev,
        dressCode: ev.dressCode || ev.dress_code || DEFAULT_EVENTS[idx % DEFAULT_EVENTS.length]?.dressCode,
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
  const vivaahEvent = findEventByKeyword(['vivaah', 'vivah', 'phere', 'wedding', 'shaadi', 'lagan'], 2);
  const receptionEvent = findEventByKeyword(['reception', 'dinner', 'walima'], 3);

  const galleryPhotos: string[] = Array.isArray(content.gallery)
    ? content.gallery
    : Array.isArray(content.photos)
      ? content.photos
      : [];

  // Audio resolution & user-initiated playback control
  const hasNoMusic = content.musicChoice === 'none';
  const resolvedAudioUrl = useMemo(() => {
    if (hasNoMusic) return '';
    return (
      content.musicMeta?.audio_url ||
      content.audioTrack ||
      '/templates/mor-pankh/media/music.mp3'
    );
  }, [hasNoMusic, content.musicMeta?.audio_url, content.audioTrack]);

  const musicTrackTitle =
    content.musicTitle || content.musicMeta?.title || 'Morpankh Royal Shehnai';

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const section2Ref = useRef<HTMLDivElement | null>(null);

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
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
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

  const defaultCelebrationRows = [
    { icon: Calendar, label: 'Date', value: '' },
    { icon: Clock, label: 'Time', value: '' },
    { icon: MapPin, label: 'Venue', value: '' },
    { icon: Shirt, label: 'Dress Code', value: '' },
  ];

  const cardMotion = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.55 },
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative w-full overflow-x-hidden bg-[#082D2E] text-[#2F2925] selection:bg-[#0E4D4F] selection:text-[#F4E7C8]">
        {/* Lazy Audio Element (never autoplays before guest interaction) */}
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
          aria-label="Cover Opening Screen"
          className="relative flex min-h-[88vh] flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#0E4D4F] via-[#0B3F41] to-[#062223] px-3 py-8 sm:px-6 sm:py-12"
        >
          <TealLatticeWatermarkBg />

          {/* Corner Peacock Feathers */}
          <div className="pointer-events-none absolute -left-8 top-4 rotate-[26deg] opacity-90 sm:-left-4">
            <MorPankhFeather className="h-32 w-22 sm:h-44 sm:w-28" goldOutline />
          </div>
          <div className="pointer-events-none absolute -right-8 top-4 rotate-[-26deg] scale-x-[-1] opacity-90 sm:-right-4">
            <MorPankhFeather className="h-32 w-22 sm:h-44 sm:w-28" goldOutline />
          </div>
          <div className="pointer-events-none absolute -left-8 bottom-12 rotate-[64deg] opacity-70 hidden sm:block">
            <MorPankhFeather className="h-36 w-24" goldOutline />
          </div>
          <div className="pointer-events-none absolute -right-8 bottom-12 rotate-[-64deg] scale-x-[-1] opacity-70 hidden sm:block">
            <MorPankhFeather className="h-36 w-24" goldOutline />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            className="relative z-10 w-full max-w-xl"
          >
            {/* Mughal Scalloped Arch Cover Card */}
            <div
              className="relative overflow-hidden border-2 border-[#D4AF37]/85 bg-gradient-to-b from-[#0B4345] via-[#093638] to-[#052122] px-5 pt-10 pb-8 sm:px-10 sm:pt-12 sm:pb-10 text-center shadow-[0_30px_80px_rgba(0,0,0,0.55)]"
              style={{
                borderRadius: '240px 240px 28px 28px / 120px 120px 28px 28px',
              }}
            >
              {/* Inner Dashed Gold Arch */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 border border-[#E3D3AE]/55 border-dashed"
                style={{
                  borderRadius: '225px 225px 22px 22px / 110px 110px 22px 22px',
                }}
              />

              {/* Hanging Bells Inside Arch */}
              <div className="pointer-events-none absolute left-7 top-10 sm:left-12">
                <HangingTassel className="h-14 w-5" variant="bell" />
              </div>
              <div className="pointer-events-none absolute right-7 top-10 sm:right-12">
                <HangingTassel className="h-14 w-5" variant="bell" />
              </div>

              <div className="relative z-10 flex flex-col items-center">
                {/* Ganesha Gold Crest + Sanskrit Invocation */}
                <GaneshaGoldCrest className="h-14 w-14 sm:h-16 sm:w-16 mb-2" />
                <p className="font-hindi text-base sm:text-lg text-[#F4E7C8] tracking-wide">
                  ॥ श्री गणेशाय नमः ॥
                </p>

                <LotusDivider className="my-3 w-full max-w-[230px]" variant="magenta" light />

                {/* Personal Guest Greeting Badge */}
                {guestName && (
                  <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/60 bg-[#072B2C]/80 px-4 py-1 text-xs font-medium tracking-wider text-[#F4E7C8]">
                    <Sparkles size={12} className="text-[#D4AF37]" />
                    <span>Cordially Inviting {guestName}</span>
                  </div>
                )}

                {/* Couple Names */}
                <h1 className="font-serif text-5xl sm:text-6xl font-semibold tracking-wide text-[#F4E7C8] leading-tight">
                  {groom}
                </h1>
                <div className="my-1.5 flex w-full max-w-[220px] items-center justify-center gap-3">
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#D4AF37]" />
                  <span className="font-script text-2xl sm:text-3xl text-[#D4AF37]">weds</span>
                  <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#D4AF37]" />
                </div>
                <h2 className="font-serif text-5xl sm:text-6xl font-semibold tracking-wide text-[#F4E7C8] leading-tight">
                  {bride}
                </h2>

                <LotusDivider className="my-4 w-full max-w-[250px]" variant="magenta" light />

                <p className="font-serif text-lg sm:text-xl uppercase tracking-[0.26em] text-[#E3D3AE]">
                  {details.invitationTitle}
                </p>

                <GoldDotDivider className="my-2.5 w-full max-w-[160px]" light />

                <p className="font-serif text-lg sm:text-xl tracking-[0.22em] text-[#F4E7C8]">
                  {dotDateDisplay}
                </p>
                <p className="mt-1 font-body text-[15px] text-[#E3D3AE]/90 max-w-sm">
                  {venueName}
                </p>

                {/* Open Invitation CTA */}
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={handleOpenInvitation}
                    className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-[#F5E5BC]/75 bg-gradient-to-r from-[#D4AF37] via-[#C8A253] to-[#A98234] px-7 py-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#072627] shadow-[0_10px_28px_rgba(0,0,0,0.35)] transition hover:brightness-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5E5BC]"
                  >
                    <span>{hasOpened ? 'Invitation Opened · Scroll Down' : 'Open Invitation'}</span>
                  </button>
                </div>

                {/* Illuminated Lake Palace + Facing Peacocks */}
                <div className="mt-6 w-full">
                  <PalaceLakeBackdrop className="w-full max-w-[330px] mx-auto opacity-90" />
                  <FacingPeacocksFooter
                    className="-mt-6 w-full max-w-[290px] mx-auto"
                    tealMode
                    lotusVariant="magenta"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 2 – WEDDING INVITATION (PDF Page 2)                       */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <div ref={section2Ref}>
          <MughalArchFrame id="section-invitation" showApexLamp tasselVariant="pearl">
            <motion.div {...cardMotion} className="text-center">
              <p className="font-hindi text-xl sm:text-2xl font-medium text-[#0E4D4F]">
                ॥ आप सादर आमंत्रित हैं ॥
              </p>

              <LotusDivider className="my-3.5 max-w-[230px]" variant="magenta" />

              <p className="font-serif italic text-lg sm:text-xl text-[#4E4239] max-w-md mx-auto">
                With joyful hearts, we invite you to celebrate the wedding of
              </p>

              <div className="my-5">
                <h3 className="font-serif text-4xl sm:text-5xl font-semibold text-[#0E4D4F]">
                  {groom}
                </h3>
                <div className="my-1.5 flex items-center justify-center gap-3 max-w-[220px] mx-auto">
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#B69A70]" />
                  <LotusFlower className="h-6 w-8" variant="magenta" />
                  <span className="font-script text-xl text-[#9E2A5B]">weds</span>
                  <LotusFlower className="h-6 w-8" variant="magenta" />
                  <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#B69A70]" />
                </div>
                <h3 className="font-serif text-4xl sm:text-5xl font-semibold text-[#0E4D4F]">
                  {bride}
                </h3>
              </div>

              <GoldDotDivider className="my-4 max-w-[220px]" />

              <p className="mx-auto max-w-md font-body text-[15px] sm:text-base leading-relaxed text-[#4E4239]">
                {familyInviteMessage}
              </p>

              <div className="mt-7">
                <FacingPeacocksFooter className="w-full max-w-[290px] mx-auto" />
              </div>
            </motion.div>
          </MughalArchFrame>
        </div>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 3 – GROOM'S FAMILY (PDF Page 3)                           */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <MughalArchFrame id="section-groom-family" tasselVariant="diamond">
          <motion.div {...cardMotion} className="text-center">
            <h2 className="font-script text-2xl sm:text-3xl text-[#0E4D4F]">
              The Groom&apos;s Family
            </h2>
            <LotusDivider className="my-2.5 max-w-[220px]" variant="magenta" />
            <p className="font-serif text-xs uppercase tracking-[0.26em] text-[#8E6F3E]">
              With Love and Blessings
            </p>

            <PortraitMedallionFrame
              src={details.groomPhoto}
              alt={`${details.groomFullName} portrait`}
              placeholderLabel="Groom's Photo"
            />

            <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0E4D4F] mt-2">
              {details.groomFullName}
            </h3>

            <GoldDotDivider className="my-3 max-w-[200px]" />
            <p className="font-script text-lg text-[#9E2A5B]">son of</p>
            <p className="mt-1 font-serif text-lg sm:text-xl font-medium text-[#2F2925]">
              {details.groomParents}
            </p>

            <GoldDotDivider className="my-3 max-w-[200px]" />
            <p className="font-script text-lg text-[#9E2A5B]">grandson of</p>
            <p className="mt-1 font-serif text-base sm:text-lg text-[#4E4239] max-w-md mx-auto">
              {details.groomGrandparents}
            </p>

            <div className="mt-6">
              <FacingPeacocksFooter className="w-full max-w-[290px] mx-auto" />
            </div>
          </motion.div>
        </MughalArchFrame>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 4 – BRIDE'S FAMILY (PDF Page 4)                           */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <MughalArchFrame id="section-bride-family" tasselVariant="lotus-gem">
          <motion.div {...cardMotion} className="text-center">
            <h2 className="font-script text-2xl sm:text-3xl text-[#0E4D4F]">
              The Bride&apos;s Family
            </h2>
            <LotusDivider className="my-2.5 max-w-[220px]" variant="magenta" />
            <p className="font-serif text-xs uppercase tracking-[0.26em] text-[#8E6F3E]">
              With Love and Blessings
            </p>

            <PortraitMedallionFrame
              src={details.bridePhoto}
              alt={`${details.brideFullName} portrait`}
              placeholderLabel="Bride's Photo"
            />

            <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0E4D4F] mt-2">
              {details.brideFullName}
            </h3>

            <GoldDotDivider className="my-3 max-w-[200px]" />
            <p className="font-script text-lg text-[#9E2A5B]">daughter of</p>
            <p className="mt-1 font-serif text-lg sm:text-xl font-medium text-[#2F2925]">
              {details.brideParents}
            </p>

            <GoldDotDivider className="my-3 max-w-[200px]" />
            <p className="font-script text-lg text-[#9E2A5B]">granddaughter of</p>
            <p className="mt-1 font-serif text-base sm:text-lg text-[#4E4239] max-w-md mx-auto">
              {details.brideGrandparents}
            </p>

            <div className="mt-6">
              <FacingPeacocksFooter className="w-full max-w-[290px] mx-auto" />
            </div>
          </motion.div>
        </MughalArchFrame>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 5 – OUR STORY / PHOTO GALLERY (PDF Page 5)                */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <MughalArchFrame id="section-gallery" showApexLamp tasselVariant="pearl">
          <motion.div {...cardMotion} className="text-center">
            <p className="font-script text-2xl text-[#8E6F3E]">Our Story</p>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#0E4D4F] mt-0.5">
              Gallery
            </h2>
            <LotusDivider className="my-3 max-w-[220px]" variant="magenta" />
            <p className="font-body text-[15px] text-[#4E4239] max-w-md mx-auto mb-7">
              {details.storySubtitle}
            </p>

            {/* 2-over-1 Peacock Feather Photo Frames */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-7 items-start">
              {[0, 1, 2].map((slotIdx) => {
                const caption =
                  details.galleryCaptions?.[slotIdx] ||
                  ['#TheWeddingStory', '#Adventures', '#Forever'][slotIdx];
                return (
                  <div
                    key={slotIdx}
                    className={
                      slotIdx === 2
                        ? 'sm:col-span-2 sm:mx-auto sm:w-full sm:max-w-[260px]'
                        : ''
                    }
                  >
                    <FeatherShapedGalleryFrame
                      src={galleryPhotos[slotIdx]}
                      alt={`${groom} & ${bride} — ${caption}`}
                      caption={caption}
                      placeholderTitle={`Moment ${slotIdx + 1}`}
                    />
                  </div>
                );
              })}
            </div>

            {/* Extra Photos Beyond 3 (when host uploads up to 8) */}
            {galleryPhotos.length > 3 && (
              <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-4 pt-6 border-t border-[#C8A253]/40">
                {galleryPhotos.slice(3).map((extraUrl, idx) => (
                  <div
                    key={idx}
                    className="aspect-square overflow-hidden rounded-2xl border-2 border-[#C8A253]/70 bg-[#EDE6D7]"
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
            )}

            <div className="mt-8">
              <FacingPeacocksFooter className="w-full max-w-[290px] mx-auto" />
            </div>
          </motion.div>
        </MughalArchFrame>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 6 – THE CELEBRATIONS: HALDI & SANGEET (PDF Page 6)        */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <section
          id="section-haldi-sangeet"
          className="relative overflow-hidden bg-gradient-to-b from-[#0E4D4F] via-[#0B4345] to-[#082D2E] px-3 py-10 sm:px-6 sm:py-14"
        >
          <TealLatticeWatermarkBg />
          <div className="relative z-10 mx-auto max-w-4xl">
            <motion.div {...cardMotion} className="text-center mb-8">
              <p className="font-serif text-xs uppercase tracking-[0.28em] text-[#E3D3AE]">
                Auspicious Gatherings
              </p>
              <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold uppercase tracking-[0.14em] text-[#F4E7C8]">
                The Celebrations
              </h2>
              <LotusDivider className="my-3 max-w-[230px]" variant="magenta" light />
              <p className="font-serif text-xs sm:text-sm tracking-[0.26em] text-[#E3D3AE] uppercase">
                Love · Music · Tradition · Together
              </p>
            </motion.div>

            {/* Two Side-by-Side Arched Ivory Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  event: haldiEvent,
                  illustration: <HaldiArtIllustration className="w-40 h-24 mx-auto" />,
                  fallbackTagline: 'A SPLASH OF LOVE · A BRIGHTER TOMORROW',
                  lotusVariant: 'magenta' as const,
                },
                {
                  event: sangeetEvent,
                  illustration: <SangeetDholakIllustration className="w-40 h-24 mx-auto" />,
                  fallbackTagline: 'MUSIC BRINGS US CLOSER',
                  lotusVariant: 'teal' as const,
                },
              ].map(({ event, illustration, fallbackTagline, lotusVariant }, idx) => (
                <motion.article
                  key={event.name + idx}
                  {...cardMotion}
                  className="relative flex flex-col justify-between overflow-hidden border-2 border-[#C8A253] bg-[#FAF7F2] px-6 pt-10 pb-6 text-center shadow-[0_22px_50px_rgba(3,20,21,0.45)]"
                  style={{
                    borderRadius: '180px 180px 24px 24px / 95px 95px 24px 24px',
                  }}
                >
                  <div>
                    <LotusFlower className="mx-auto h-10 w-14 mb-2" variant={lotusVariant} />
                    <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0E4D4F]">
                      {event.name}
                    </h3>
                    <GoldDotDivider className="my-2.5 max-w-[160px]" />
                    <p className="font-serif text-xs uppercase tracking-[0.2em] text-[#8E6F3E] mb-4">
                      {event.tagline || fallbackTagline}
                    </p>
                    {event.description && (
                      <p className="font-body text-[15px] text-[#4E4239] mb-5 leading-relaxed">
                        {event.description}
                      </p>
                    )}

                    <div className="space-y-3 text-left max-w-xs mx-auto border-t border-b border-[#C8A253]/45 py-4">
                      {[
                        { icon: Calendar, label: 'Date', value: event.date },
                        { icon: Clock, label: 'Time', value: event.time },
                        { icon: MapPin, label: 'Venue', value: event.venue },
                        { icon: Shirt, label: 'Dress Code', value: event.dressCode },
                      ].map((row) => {
                        const IconComp = row.icon;
                        return (
                          <div key={row.label} className="flex items-start gap-2.5 text-[15px]">
                            <IconComp size={16} className="mt-1 shrink-0 text-[#0E4D4F]" />
                            <div className="min-w-0">
                              <span className="font-serif font-semibold text-[#0E4D4F]">
                                {row.label}:{' '}
                              </span>
                              <span className="font-body text-[#3D342E]">
                                {row.value || 'To be announced'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5">{illustration}</div>
                </motion.article>
              ))}
            </div>

            <div className="mt-8">
              <FacingPeacocksFooter className="w-full max-w-[300px] mx-auto" tealMode />
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 7 – VIVAAH / PHERE & RECEPTION (PDF Page 7)               */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <section
          id="section-vivaah-reception"
          className="relative overflow-hidden bg-gradient-to-b from-[#082D2E] via-[#0A3A3C] to-[#0E4D4F] px-3 py-10 sm:px-6 sm:py-14"
        >
          <TealLatticeWatermarkBg />
          <div className="relative z-10 mx-auto max-w-3xl space-y-7">
            <motion.div {...cardMotion} className="text-center">
              <p className="font-script text-2xl text-[#E3D3AE]">The Celebrations</p>
              <GoldDotDivider className="mt-2 max-w-[200px]" light />
            </motion.div>

            {[
              {
                event: vivaahEvent,
                lotus: 'magenta' as const,
                subtitle: 'TWO SOULS · SEVEN PROMISES · A LIFETIME TOGETHER',
              },
              {
                event: receptionEvent,
                lotus: 'teal' as const,
                subtitle: 'GOOD FOOD · GREAT COMPANY · A BRIGHTER TOMORROW',
              },
            ].map(({ event, lotus, subtitle }, idx) => (
              <motion.article
                key={event.name + idx}
                {...cardMotion}
                className="relative overflow-hidden border-2 border-[#C8A253] bg-[#FAF7F2] px-5 pt-10 pb-8 sm:px-9 text-center shadow-[0_22px_52px_rgba(3,20,21,0.45)]"
                style={{
                  borderRadius: '140px 140px 26px 26px / 65px 65px 26px 26px',
                }}
              >
                <div className="pointer-events-none absolute -left-3 -bottom-2 rotate-[35deg] opacity-75 hidden sm:block">
                  <MorPankhFeather className="h-24 w-16" />
                </div>
                <div className="pointer-events-none absolute -right-3 -bottom-2 rotate-[-35deg] scale-x-[-1] opacity-75 hidden sm:block">
                  <MorPankhFeather className="h-24 w-16" />
                </div>

                <LotusFlower className="mx-auto h-10 w-14 mb-2" variant={lotus} />
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0E4D4F]">
                  {event.name}
                </h3>
                <p className="mt-1 font-serif text-xs uppercase tracking-[0.22em] text-[#8E6F3E]">
                  {event.tagline || subtitle}
                </p>

                <GoldDotDivider className="my-4 max-w-[260px]" />

                <div className="grid grid-cols-1 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#C8A253]/55 text-center">
                  {[
                    { icon: Calendar, label: 'DATE', value: event.date },
                    { icon: Clock, label: 'TIME', value: event.time },
                    { icon: MapPin, label: 'VENUE', value: event.venue },
                    { icon: Shirt, label: 'DRESS CODE', value: event.dressCode },
                  ].map((col, colIdx) => {
                    const IconComp = col.icon || defaultCelebrationRows[colIdx].icon;
                    return (
                      <div key={col.label} className="px-3 py-3 sm:py-1 flex flex-col items-center">
                        <IconComp size={16} className="text-[#9E2A5B] mb-1.5" />
                        <span className="font-serif text-xs font-bold tracking-[0.18em] text-[#0E4D4F]">
                          {col.label}
                        </span>
                        <span className="mt-1 font-body text-[15px] text-[#3D342E] leading-snug">
                          {col.value || 'TBA'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 8 – VENUE & JOURNEY (PDF Page 8)                          */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <MughalArchFrame id="section-venue" showPillars tasselVariant="lotus-gem">
          <motion.div {...cardMotion} className="text-center">
            <h2 className="font-script text-3xl sm:text-4xl text-[#0E4D4F]">
              Venue &amp; Journey
            </h2>
            <p className="mt-1.5 font-serif text-xs uppercase tracking-[0.22em] text-[#8E6F3E]">
              Same Roads Lead to Beautiful Beginnings
            </p>
            <LotusDivider className="my-3.5 max-w-[220px]" variant="magenta" />

            {/* Notched Venue Card */}
            <div className="mx-auto max-w-md rounded-2xl border-2 border-[#C8A253] bg-[#F4EFE4] p-5 shadow-inner">
              {details.venuePhoto ? (
                <div className="mb-4 aspect-[16/9] overflow-hidden rounded-xl border border-[#C8A253]/60">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={details.venuePhoto}
                    alt={venueName}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="mb-4 rounded-xl border border-[#C8A253]/45 bg-gradient-to-b from-[#0E4D4F]/10 to-[#FAF7F2] py-5 px-4 flex flex-col items-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0E4D4F] text-[#E3D3AE] shadow">
                    <MapPin size={20} />
                  </div>
                  <p className="mt-2 font-serif text-xs uppercase tracking-[0.22em] text-[#0E4D4F]">
                    Royal Wedding Destination
                  </p>
                </div>
              )}

              <h3 className="font-serif text-2xl font-semibold text-[#0E4D4F]">{venueName}</h3>
              <p className="mt-1 font-body text-[15px] text-[#4E4239] leading-relaxed">
                {venueAddress}
              </p>

              <a
                href={resolvedMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#0E4D4F] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] shadow-md transition hover:bg-[#093839] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A70]"
              >
                <MapPin size={14} className="text-[#E3D3AE]" />
                <span>Get Directions</span>
                <ExternalLink size={12} />
              </a>
            </div>

            {/* Travel & Stay Two-Column Split */}
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-6 text-left border-t border-b border-[#C8A253]/50 py-6">
              <div className="space-y-3 sm:pr-4 sm:border-r sm:border-[#C8A253]/40">
                <div className="flex items-center gap-2 text-[#0E4D4F]">
                  <Car size={18} />
                  <h4 className="font-serif text-base font-bold uppercase tracking-wider">
                    Travel
                  </h4>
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

              <div className="space-y-3 sm:pl-2">
                <div className="flex items-center gap-2 text-[#0E4D4F]">
                  <BedDouble size={18} />
                  <h4 className="font-serif text-base font-bold uppercase tracking-wider">
                    Stay
                  </h4>
                </div>
                <p className="font-body text-[15px] text-[#3D342E]">
                  <strong>Recommended Hotels:</strong> {details.stayInfo?.recommended}
                </p>
                <p className="font-body text-[15px] text-[#3D342E]">
                  <strong>Other Options:</strong> {details.stayInfo?.other}
                </p>
              </div>
            </div>

            {/* Contact Info */}
            <div className="mt-5">
              <p className="font-serif text-xs uppercase tracking-[0.22em] text-[#8E6F3E]">
                For Any Queries
              </p>
              <a
                href={cleanPhoneHref}
                className="mt-1 inline-flex items-center gap-2 font-serif text-lg font-semibold text-[#0E4D4F] hover:underline"
              >
                <Phone size={15} />
                <span>{details.contactNumber}</span>
              </a>
            </div>

            <div className="mt-5">
              <FacingPeacocksFooter className="w-full max-w-[290px] mx-auto" />
            </div>
          </motion.div>
        </MughalArchFrame>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 9 – WITH BEST COMPLIMENTS FROM (PDF Page 9)               */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <MughalArchFrame id="section-compliments" tasselVariant="pearl">
          <motion.div {...cardMotion} className="text-center">
            <LotusFlower className="mx-auto h-10 w-14 mb-2" variant="magenta" />
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold uppercase tracking-wide text-[#0E4D4F] leading-tight">
              With Best
              <br />
              Compliments From
            </h2>
            <LotusDivider className="my-4 max-w-[230px]" variant="magenta" />

            {/* 2x2 Royal Family Compliments Grid */}
            <div className="relative mx-auto my-6 max-w-lg grid grid-cols-1 sm:grid-cols-2 border border-[#C8A253]/50 rounded-2xl overflow-hidden bg-[#FAF7F2]/75">
              {(details.compliments || []).slice(0, 4).map((item, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col items-center justify-center p-6 border-[#C8A253]/45 ${
                    idx < 2 ? 'border-b' : 'sm:border-b-0 border-b last:border-b-0'
                  } ${idx % 2 === 0 ? 'sm:border-r' : ''}`}
                >
                  <LotusFlower className="h-7 w-10 mb-2 opacity-90" variant="magenta" />
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#0E4D4F]">
                    {item.familyName}
                  </h3>
                  <p className="mt-1 font-script text-base text-[#8E6F3E]">
                    {item.relationship}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <FacingPeacocksFooter className="w-full max-w-[290px] mx-auto" />
            </div>
          </motion.div>
        </MughalArchFrame>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 10 – A NOTE FROM US (PDF Page 10)                         */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <MughalArchFrame id="section-note" tasselVariant="lotus-gem">
          <motion.div {...cardMotion} className="text-center">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold uppercase tracking-wide text-[#0E4D4F] leading-tight">
              A Note
              <br />
              From Us
            </h2>
            <LotusDivider className="my-4 max-w-[220px]" variant="magenta" />

            <div className="mx-auto max-w-md space-y-4 font-body text-[15px] sm:text-base leading-relaxed text-[#3D342E]">
              {String(details.personalNote || '')
                .split(/\n\n+/)
                .filter(Boolean)
                .map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
            </div>

            <p className="mt-7 font-script text-3xl sm:text-4xl text-[#0E4D4F]">
              {groom} <span className="font-serif text-xl italic text-[#B69A70]">and</span> {bride}
            </p>

            <LotusDivider className="my-5 max-w-[220px]" variant="magenta" />
            <FacingPeacocksFooter className="w-full max-w-[290px] mx-auto" />
          </motion.div>
        </MughalArchFrame>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 11 – RSVP (PDF Page 11)                                   */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <MughalArchFrame id="section-rsvp" showPillars tasselVariant="pearl">
          <motion.div {...cardMotion} className="text-center">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0E4D4F] leading-tight">
              Your Presence Matters.
            </h2>
            <p className="mt-2 font-body text-[15px] text-[#4E4239] max-w-sm mx-auto">
              Kindly let us know if you will be joining our celebrations.
            </p>
            <LotusDivider className="my-4 max-w-[220px]" variant="magenta" />

            {rsvpComponent ? (
              <div className="mt-2">{rsvpComponent}</div>
            ) : (
              <PreviewRsvpForm
                events={events}
                rsvpDeadline={details.rsvpDeadline || '30 November 2026'}
                icsHref={icsHref}
                gcalHref={gcalHref}
              />
            )}

            <div className="mt-7">
              <FacingPeacocksFooter className="w-full max-w-[290px] mx-auto" />
            </div>
          </motion.div>
        </MughalArchFrame>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECTION 12 – FINAL GREETING (PDF Page 12)                         */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <section
          id="section-final-greeting"
          className="relative overflow-hidden bg-gradient-to-b from-[#0C4648] via-[#093839] to-[#052021] px-3 pt-10 pb-24 sm:px-6 sm:pt-14 sm:pb-24"
        >
          <TealLatticeWatermarkBg />

          <div className="pointer-events-none absolute -left-8 top-14 rotate-[32deg] opacity-85">
            <MorPankhFeather className="h-36 w-24" goldOutline />
          </div>
          <div className="pointer-events-none absolute -right-8 top-14 rotate-[-32deg] scale-x-[-1] opacity-85">
            <MorPankhFeather className="h-36 w-24" goldOutline />
          </div>

          <motion.div
            {...cardMotion}
            className="relative z-10 mx-auto max-w-xl border-2 border-[#C8A253] bg-[#FAF7F2] px-6 pt-12 pb-8 sm:px-10 text-center shadow-[0_28px_70px_rgba(0,0,0,0.5)]"
            style={{
              borderRadius: '210px 210px 26px 26px / 110px 110px 26px 26px',
            }}
          >
            <LotusFlower className="mx-auto h-11 w-16 mb-2" variant="magenta" />

            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0E4D4F] leading-snug">
              Your Presence
              <br />
              Means the World
              <br />
              to Us
            </h2>

            <LotusDivider className="my-4 max-w-[220px]" variant="magenta" />

            <p className="font-script text-2xl sm:text-3xl text-[#9E2A5B] break-words">
              {details.hashtag}
            </p>

            {/* Quick Interactive Footer Links */}
            <div className="mt-5 space-y-2.5 text-[15px] text-[#3D342E]">
              {details.instagram && (
                <div>
                  <a
                    href={instagramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-medium text-[#0E4D4F] hover:underline"
                  >
                    <Instagram size={16} className="text-[#9E2A5B]" />
                    <span>Instagram: {details.instagram}</span>
                  </a>
                </div>
              )}

              {details.contactNumber && (
                <div>
                  <a
                    href={cleanPhoneHref}
                    className="inline-flex items-center gap-2 font-medium text-[#0E4D4F] hover:underline"
                  >
                    <Phone size={15} className="text-[#8E6F3E]" />
                    <span>Contact: {details.contactNumber}</span>
                  </a>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href={icsHref}
                  download={slug ? undefined : 'morpankh-wedding.ics'}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0E4D4F] px-5 py-2 text-xs font-semibold uppercase tracking-widest text-[#FAF7F2] shadow hover:bg-[#093839] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A70]"
                >
                  <Download size={14} />
                  <span>Add to Calendar (.ics)</span>
                </a>
                <a
                  href={gcalHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#0E4D4F] bg-white px-5 py-2 text-xs font-semibold uppercase tracking-widest text-[#0E4D4F] hover:bg-[#FAF7F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A70]"
                >
                  <Calendar size={14} />
                  <span>Google Calendar</span>
                </a>
              </div>
            </div>

            <LotusDivider className="my-5 max-w-[220px]" variant="magenta" />

            <p className="font-serif text-base text-[#4E4239]">
              Hosted with love by the
              <br />
              <strong className="text-[#0E4D4F] font-semibold">{details.hostedBy}</strong>
            </p>

            <div className="mt-6">
              <FacingPeacocksFooter className="w-full max-w-[290px] mx-auto" />
            </div>

            {isPreview && (
              <p className="mt-4 text-xs uppercase tracking-[0.2em] text-[#8E6F3E]">
                Aahvaaan · Morpankh Vivah Interactive Preview
              </p>
            )}
          </motion.div>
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

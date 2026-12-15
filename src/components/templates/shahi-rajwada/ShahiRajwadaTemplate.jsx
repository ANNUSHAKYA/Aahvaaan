'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import {
  Calendar, MapPin, Clock, Volume2, VolumeX, Sparkles,
  Heart, Download, Navigation, Play, Pause, ChevronRight, Check
} from 'lucide-react';
import RajwadaGateOverlay from './RajwadaGateOverlay';
import UnrollingScroll from './UnrollingScroll';
import RevealDateSlot from './RevealDateSlot';
import DepthParallaxFrame from '../../invitation/shared/DepthParallaxFrame';
import { useInviteLanguage } from '../../invitation/shared/InviteLanguageContext';
import { TEMPLATES } from '@/lib/templates';

const DEFAULT_CEREMONIES = [
  {
    name: 'Haldi',
    chapter: '01',
    tagline: 'A little sunshine, fragrant turmeric, and flower showers',
    date: 'Friday, 16 April 2027',
    time: '10:00 AM IST',
    venue: 'The Marigold Courtyard, Rambagh Palace',
    attire: 'Sunshine Yellows & Florals',
    icon: '✨',
    image: '/templates/shahi-rajwada/card-haldi.webp',
  },
  {
    name: 'Mehendi',
    chapter: '02',
    tagline: 'Love written in fragrant henna and folk tunes',
    date: 'Friday, 16 April 2027',
    time: '4:00 PM IST',
    venue: 'The Garden Pavilion, Rambagh Palace',
    attire: 'Garden Greens & Pastel Florals',
    icon: '🌿',
    image: '/templates/shahi-rajwada/card-mehendi.webp',
  },
  {
    name: 'Sangeet & Jaago',
    chapter: '03',
    tagline: 'An energetic evening of family dance battles & live dhol',
    date: 'Friday, 16 April 2027',
    time: '7:00 PM IST',
    venue: 'The Palace Courtyard, Rambagh Palace',
    attire: 'Jewel Tones, Velvet & Sequins',
    icon: '🎶',
    image: '/templates/shahi-rajwada/card-sangeet.webp',
  },
  {
    name: 'Baraat & Swagat',
    chapter: '04',
    tagline: 'Royal procession with brass band & dhol beats',
    date: 'Saturday, 17 April 2027',
    time: '3:30 PM IST',
    venue: 'The Grand Palace Gates, Rambagh Palace',
    attire: 'Regal Safas & Sherwanis',
    icon: '🎺',
    image: '/templates/shahi-rajwada/card-baraat.webp',
  },
  {
    name: 'Vivaah & Pheras',
    chapter: '05',
    tagline: 'Seven sacred promises under Vedic chants at golden hour',
    date: 'Saturday, 17 April 2027',
    time: '5:00 PM IST',
    venue: 'The Royal Mandap, Rambagh Palace',
    attire: 'Royal Rajputana Silks & Zari',
    icon: '🔥',
    image: '/templates/shahi-rajwada/card-vivaah.webp',
  },
  {
    name: 'Reception',
    chapter: '06',
    tagline: 'To new beginnings and celebratory royal banquet toasts',
    date: 'Saturday, 17 April 2027',
    time: '7:30 PM IST',
    venue: 'The Grand Palace Lawns, Rambagh Palace',
    attire: 'Black Tie, Tuxedo & Evening Glamour',
    icon: '🥂',
    image: '/templates/shahi-rajwada/card-reception.webp',
  },
];

const DEFAULT_PHOTOS = [
  'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=600&fit=crop&q=80',
  'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=600&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=600&fit=crop&q=80',
];

export default function ShahiRajwadaTemplate({
  theme = null,
  content = {},
  guestName = '',
  rsvpComponent = null,
  isPreview = false,
}) {
  const { lang } = useInviteLanguage();
  const isHindi = lang === 'hi';
  const hindi = content.hindi || {};

  const brideName = content.brideName || 'Ananya';
  const groomName = content.groomName || 'Kabir';
  const displayBride = isHindi && hindi.bride_name?.trim() ? hindi.bride_name.trim() : brideName;
  const displayGroom = isHindi && hindi.groom_name?.trim() ? hindi.groom_name.trim() : groomName;

  const weddingDate = content.weddingDate || '2026-12-14';
  const venue = content.venue || 'Rambagh Palace, Jaipur';
  const displayVenue = isHindi && hindi.venue_name?.trim() ? hindi.venue_name.trim() : venue;
  const displayNote = isHindi && hindi.family_note?.trim() ? hindi.family_note.trim() : content.familyNote;
  const displayShloka = isHindi && hindi.shloka?.trim() ? hindi.shloka.trim() : (hindi.shloka?.trim() || '॥ श्री गणेशाय नमः ॥');
  const venueAddress = content.address || 'Bhawani Singh Rd, Jaipur, Rajasthan 302005';
  const mapsUrl =
    content.maps_url ||
    content.mapUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`;

  const palette = {
    primary: content.paletteOverride?.primary || theme?.colors?.primary || '#5A0E24',
    accent: content.paletteOverride?.accent || theme?.colors?.accent || '#D4AF37',
    parchment: content.paletteOverride?.bg || theme?.colors?.parchment || '#F7EEDB',
  };

  const events = content.events && content.events.length > 0 ? content.events : DEFAULT_CEREMONIES;
  const gallery = content.gallery && content.gallery.length > 0 ? content.gallery : DEFAULT_PHOTOS;

  const rawTrack = content.audioTrack || content.musicMeta?.audio_url || content.musicChoice || '';
  const audioTrack =
    rawTrack.startsWith('/') || rawTrack.startsWith('http')
      ? rawTrack
      : '/templates/mor-pankh/media/music.mp3';
  const songTitle = content.musicMeta?.title || content.musicTitle || 'Royal Shehnai & Sitar';

  const [musicPlaying, setMusicPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const audioRef = useRef(null);

  const handleGatesOpen = () => {
    if (audioRef.current && !audioError) {
      if (!audioRef.current.src) {
        audioRef.current.src = audioTrack;
      }
      audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => {});
    }
  };

  const toggleAudio = () => {
    if (!audioRef.current || audioError) return;
    if (!audioRef.current.src) {
      audioRef.current.src = audioTrack;
    }
    if (musicPlaying) {
      audioRef.current.pause();
      setMusicPlaying(false);
    } else {
      audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => {});
    }
  };

  const downloadCalendar = (event) => {
    const title = `${brideName} & ${groomName}'s ${event.name || 'Wedding Ceremony'}`;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Aahvaaan//RajwadaSandhya//EN',
      'BEGIN:VEVENT',
      `SUMMARY:${title}`,
      `DESCRIPTION:${event.tagline || ''}`,
      `LOCATION:${event.venue || venue}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(event.name || 'ceremony').toLowerCase().replace(/\s+/g, '-')}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className={`relative min-h-screen font-serif text-[#3B1810] overflow-x-hidden selection:bg-[#D4AF37]/30 ${isHindi ? 'font-hindi' : ''}`}
      style={{ backgroundColor: palette.parchment }}
    >
      {/* ─── AUDIO ELEMENT ─── */}
      <audio
        ref={audioRef}
        loop
        preload="none"
        onError={() => {
          setAudioError(true);
          setMusicPlaying(false);
        }}
      />

      {/* ─── 1. INTERACTIVE SLIDING WOODEN GATES OVERLAY ─── */}
      {!isPreview && (
        <RajwadaGateOverlay
          brideName={displayBride}
          groomName={displayGroom}
          onOpen={handleGatesOpen}
          doorLeft="/templates/shahi-rajwada/door-left.webp"
          doorRight="/templates/shahi-rajwada/door-right.webp"
        />
      )}

      {/* ─── FLOATING MUSIC PLAYER ─── */}
      {!audioError && (
        <div className="fixed bottom-6 left-4 sm:left-6 z-40 max-w-[calc(100vw-2rem)]">
          <div className="flex items-center gap-2.5 rounded-full bg-[#5A0E24]/95 text-[#F7EEDB] border border-[#D4AF37]/70 shadow-[0_8px_25px_rgba(0,0,0,0.4)] backdrop-blur-md px-3 py-1.5">
            <button
              type="button"
              onClick={toggleAudio}
              className="w-8 h-8 rounded-full bg-[#D4AF37] text-[#5A0E24] flex items-center justify-center shrink-0 hover:bg-[#ebd074] active:scale-95 transition-all shadow-sm"
              title={musicPlaying ? 'Pause Music' : 'Play Music'}
            >
              {musicPlaying ? <Pause size={14} className="fill-current" /> : <Play size={14} className="fill-current ml-0.5" />}
            </button>
            <div className="flex flex-col min-w-0 pr-1 max-w-[130px] sm:max-w-[190px]">
              <span className="text-[11px] font-bold text-[#F7EEDB] truncate tracking-wide">
                {songTitle}
              </span>
              <span className="text-[9px] text-[#D4AF37]">
                {musicPlaying ? 'Playing' : 'Tap to play'}
              </span>
            </div>
            <button
              type="button"
              onClick={toggleAudio}
              className="text-[#D4AF37]/80 hover:text-[#D4AF37] p-1 transition"
            >
              {musicPlaying ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
          </div>
        </div>
      )}

      {/* ─── 2. HERO MANDAP REVEAL ─── */}
      <section id="rajwada-hero" className="relative min-h-[90vh] md:min-h-screen flex flex-col justify-between items-center text-center p-6 overflow-hidden">
        {/* Full-bleed Hero Mandap Background */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/templates/shahi-rajwada/hero-mandap.webp"
            alt="Hero Mandap"
            fill
            priority
            sizes="100vw"
            className="object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#F7EEDB]/30 via-transparent to-[#F7EEDB] pointer-events-none" />
        </div>

        {/* Top Blessing & Ganesha */}
        <div className="relative z-10 pt-10 sm:pt-14 max-w-lg mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#F7EEDB]/85 border border-[#D4AF37] shadow-sm mb-3">
            <span style={{ color: palette.accent }}>卐</span>
            <span className="text-xs uppercase tracking-[0.25em] font-semibold" style={{ color: palette.primary }}>
              {displayShloka}
            </span>
            <span style={{ color: palette.accent }}>卐</span>
          </div>

          <p className="font-serif italic text-xs md:text-sm text-[#3B1810]/80 tracking-wide max-w-sm mx-auto mb-2">
            {isHindi ? 'सात पवित्र वचन · एक अटूट बंधन' : 'Seven Sacred Promises. One Eternal Bond.'}
          </p>

          <h1
            className={`${isHindi ? 'font-hindi' : 'font-serif'} text-4xl sm:text-6xl md:text-7xl font-bold tracking-wide drop-shadow-sm my-2`}
            style={{ color: palette.primary }}
          >
            {displayBride}
            <span className="block text-2xl sm:text-3xl font-normal my-1 font-serif" style={{ color: palette.accent }}>
              {isHindi ? '— संग —' : '— & —'}
            </span>
            {displayGroom}
          </h1>

          {guestName && (
            <div
              className="mt-4 px-4 py-1.5 rounded-full text-[#F7EEDB] border inline-block shadow-md"
              style={{ backgroundColor: palette.primary, borderColor: palette.accent }}
            >
              <span className="text-xs tracking-wider">
                {isHindi ? 'सादर अभिनन्दन ' : 'Warmest Welcome to '}
                <span className="font-bold" style={{ color: palette.accent }}>{guestName}</span>
              </span>
            </div>
          )}
        </div>

        {/* Bottom Venue Badge */}
        <div className="relative z-10 pb-8 max-w-md mx-auto w-full">
          <div className="rounded-2xl bg-[#F7EEDB]/90 border p-4 backdrop-blur-xs shadow-lg text-center" style={{ borderColor: palette.accent }}>
            <p className="text-[11px] uppercase tracking-[0.2em] font-bold mb-1" style={{ color: palette.primary }}>
              {weddingDate ? new Date(weddingDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '14 December 2026'}
            </p>
            <p className={`${isHindi ? 'font-hindi' : 'font-serif'} text-sm font-semibold text-[#3B1810]`}>
              {displayVenue}
            </p>
          </div>
        </div>
      </section>

      {/* ─── 3. FAMILY UNFURLING SCROLLS ─── */}
      <section id="rajwada-families" className="relative py-16 px-4 max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-bold block mb-1">
            Royal Heritage
          </span>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-[#5A0E24]">
            Family Blessings & Lineage
          </h2>
          <div className="w-16 h-0.5 bg-[#D4AF37] mx-auto mt-2" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UnrollingScroll title="Groom's Family" subtitle="Thakur Family">
            <p className="text-xs uppercase tracking-wider text-[#D4AF37] font-semibold">
              Son of
            </p>
            <p className="text-base font-bold text-[#F7EEDB]">
              {content.groomParents || 'Smt. Sunita & Shri Rajesh Sharma'}
            </p>
            <p className="text-xs text-[#F7EEDB]/80 italic mt-1">
              Grandson of Late Smt. Kamala & Shri Ramcharan Sharma
            </p>
          </UnrollingScroll>

          <UnrollingScroll title="Bride's Family" subtitle="Kapoor Family">
            <p className="text-xs uppercase tracking-wider text-[#D4AF37] font-semibold">
              Daughter of
            </p>
            <p className="text-base font-bold text-[#F7EEDB]">
              {content.brideParents || 'Smt. Kavita & Shri Vikram Kapoor'}
            </p>
            <p className="text-xs text-[#F7EEDB]/80 italic mt-1">
              Granddaughter of Late Smt. Savitri & Shri Harish Kapoor
            </p>
          </UnrollingScroll>
        </div>

        {displayNote && (
          <div className="mt-4">
            <UnrollingScroll title={isHindi ? 'स्नेह संदेश' : 'A Note From Us'} subtitle={isHindi ? 'परिवार की ओर से' : 'With Best Compliments'}>
              <p className={`text-sm italic leading-relaxed text-[#F7EEDB]/90 ${isHindi ? 'font-hindi' : ''}`}>
                &ldquo;{displayNote}&rdquo;
              </p>
            </UnrollingScroll>
          </div>
        )}
      </section>

      {/* ─── 4. REVEAL DATE SLOT MACHINE ─── */}
      <section id="rajwada-date" className="py-12 bg-gradient-to-b from-transparent via-[#FAF1E5] to-transparent">
        <RevealDateSlot weddingDate={weddingDate} />
      </section>

      {/* ─── 5. ARCHED CEREMONIES GRID ─── */}
      <section
        id="rajwada-ceremonies"
        className="relative py-20 px-4 text-[#F7EEDB]"
        style={{ backgroundColor: palette.primary }}
      >
        {/* Ornate Gold jaali background overlay */}
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs uppercase tracking-[0.25em] font-bold block mb-1" style={{ color: palette.accent }}>
              {isHindi ? 'शुभ विवाह उत्सव' : 'Shubh Vivaah Utsav'}
            </span>
            <h2 className={`${isHindi ? 'font-hindi' : 'font-serif'} text-3xl md:text-5xl font-bold text-[#F7EEDB]`}>
              {isHindi ? 'मांगलिक कार्यक्रम' : 'Wedding Ceremonies'}
            </h2>
            <p className="font-serif italic text-xs md:text-sm text-[#D4AF37] mt-2">
              Join us in celebration, dance, and sacred Vedic traditions
            </p>
            <div className="w-20 h-0.5 bg-[#D4AF37] mx-auto mt-3" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {events.map((evt, idx) => {
              const cardImage =
                evt.image ||
                DEFAULT_CEREMONIES[idx % DEFAULT_CEREMONIES.length].image;

              return (
                <DepthParallaxFrame
                  key={idx}
                  revealDelay={idx * 0.06}
                  className="rounded-t-[70px] rounded-b-2xl"
                  sheenColor="rgba(212, 175, 55, 0.18)"
                >
                  <div
                    className="group relative h-full rounded-t-[70px] rounded-b-2xl bg-[#4A0B1D] border-2 border-[#D4AF37] overflow-hidden shadow-[0_15px_30px_rgba(0,0,0,0.5)] flex flex-col hover:border-[#F7EEDB] transition-all duration-300"
                  >
                  {/* Arched Illustration Header */}
                  <div className="relative h-64 w-full overflow-hidden bg-black/20">
                    <Image
                      src={cardImage}
                      alt={evt.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#4A0B1D] via-transparent to-transparent" />

                    {/* Chapter Tag */}
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#5A0E24]/90 border border-[#D4AF37] text-[10px] font-bold text-[#D4AF37] tracking-widest uppercase">
                      Chapter {evt.chapter || String(idx + 1).padStart(2, '0')}
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6 flex-1 flex flex-col justify-between text-center">
                    <div>
                      <h3 className={`${isHindi ? 'font-hindi' : 'font-serif'} text-2xl font-bold mb-1`} style={{ color: palette.accent }}>
                        {isHindi && evt.name_hi?.trim() ? evt.name_hi.trim() : evt.name}
                      </h3>
                      {evt.tagline && (
                        <p className="font-serif italic text-xs text-[#F7EEDB]/80 mb-4">
                          {evt.tagline}
                        </p>
                      )}

                      <div className="space-y-2 text-xs text-[#F7EEDB]/90 my-3">
                        <div className="flex items-center justify-center gap-1.5 font-semibold text-[#D4AF37]">
                          <Calendar size={13} />
                          <span>{evt.date || evt.fullDate || weddingDate}</span>
                        </div>
                        {evt.time && (
                          <div className="flex items-center justify-center gap-1.5 text-[#F7EEDB]/80">
                            <Clock size={13} />
                            <span>{evt.time}</span>
                          </div>
                        )}
                        {evt.venue && (
                          <div className="flex items-center justify-center gap-1.5 text-[#F7EEDB]/80">
                            <MapPin size={13} className="shrink-0" />
                            <span className="truncate max-w-[200px]">{evt.venue}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-6 pt-4 border-t border-[#D4AF37]/30 flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => downloadCalendar(evt)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#5A0E24] text-[#D4AF37] border border-[#D4AF37]/60 text-[11px] font-semibold hover:bg-[#6b142d] transition"
                        title="Add to Calendar"
                      >
                        <Download size={12} />
                        <span>Calendar</span>
                      </button>

                      <a
                        href={evt.maps_url || evt.mapUrl || mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#D4AF37] text-[#5A0E24] text-[11px] font-bold hover:bg-[#ebd074] transition"
                        title="Get Directions"
                      >
                        <Navigation size={12} />
                        <span>Directions</span>
                      </a>
                    </div>
                  </div>
                </div>
                </DepthParallaxFrame>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── 6. HANGING PHOTO FRAMES (#howitstarted, #adventures) ─── */}
      {gallery && gallery.length > 0 && (
        <section className="py-20 px-4 max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-bold block mb-1">
              Glimpses of Us
            </span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-[#5A0E24]">
              #HowItStarted • #Adventures
            </h2>
            <div className="w-16 h-0.5 bg-[#D4AF37] mx-auto mt-2" />
          </div>

          {/* Top Hanging String Line */}
          <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent relative mb-10">
            <div className="absolute top-0 left-1/4 -translate-y-1/2 w-2 h-2 rounded-full bg-[#5A0E24] border border-[#D4AF37]" />
            <div className="absolute top-0 left-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#5A0E24] border border-[#D4AF37]" />
            <div className="absolute top-0 left-3/4 -translate-y-1/2 w-2 h-2 rounded-full bg-[#5A0E24] border border-[#D4AF37]" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {gallery.slice(0, 4).map((photo, i) => {
              const rotation = i % 2 === 0 ? '-rotate-2' : 'rotate-2';

              return (
                <div key={i} className="flex flex-col items-center">
                  {/* Red/Gold Dotted Hanging String */}
                  <div className="w-0.5 h-8 border-l border-dashed border-[#5A0E24]" />

                  {/* Tilted Maroon & Gold Frame */}
                  <div
                    className={`relative w-full aspect-square p-2 bg-[#5A0E24] rounded-lg border-2 border-[#D4AF37] shadow-[0_12px_24px_rgba(0,0,0,0.25)] transform ${rotation} hover:rotate-0 hover:scale-105 transition-transform duration-300`}
                  >
                    <div className="relative w-full h-full rounded overflow-hidden">
                      <Image
                        src={photo}
                        alt={`Love story ${i + 1}`}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-cover"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ─── 7. RSVP EASEL BACKDROP & GUEST FORM ─── */}
      <section id="rajwada-rsvp" className="relative py-24 px-4 overflow-hidden">
        {/* Palace Backdrop Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/templates/shahi-rajwada/rsvp-palace.webp"
            alt="Palace Courtyard"
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#F7EEDB]/85 backdrop-blur-[2px]" />
        </div>

        <div className="relative z-10 max-w-lg mx-auto text-center">
          <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-bold block mb-1">
            Your Blessings
          </span>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-[#5A0E24] mb-2">
            Your Presence Means the World to Us
          </h2>
          <p className="font-serif italic text-xs text-[#3B1810]/80 mb-8 max-w-sm mx-auto">
            Please grace us with your presence and blessings on our most cherished day.
          </p>

          <DepthParallaxFrame className="rounded-3xl" sheenColor="rgba(212, 175, 55, 0.14)">
            <div className="rounded-3xl bg-[#FAF1E5] border-2 border-[#D4AF37] p-6 sm:p-8 shadow-2xl text-left">
              {rsvpComponent ? (
                rsvpComponent
              ) : (
                <div className="text-center py-6 text-sm text-[#3B1810]">
                  <Heart className="w-8 h-8 text-[#D4AF37] mx-auto mb-2" />
                  <p className="font-semibold text-[#5A0E24]">
                    RSVP will be confirmed with the host
                  </p>
                </div>
              )}
            </div>
          </DepthParallaxFrame>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer
        className="py-8 text-center text-[#F7EEDB]/80 border-t border-[#D4AF37]/40 text-xs"
        style={{ backgroundColor: palette.primary }}
      >
        <p className="font-serif tracking-widest uppercase font-semibold mb-1" style={{ color: palette.accent }}>
          Aahvaaan · Rajwada Sandhya
        </p>
        <p className="text-[10px] tracking-wider text-[#F7EEDB]/60">
          Crafted with love & heritage royal traditions
        </p>
      </footer>
    </div>
  );
}

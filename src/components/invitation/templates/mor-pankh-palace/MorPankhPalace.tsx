'use client';

import { cloneElement, isValidElement, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { Jost, Pinyon_Script, Playfair_Display, Tiro_Devanagari_Hindi } from 'next/font/google';
import GuestRsvpForm from '@/src/components/invitation/GuestRsvpForm';
import { useInviteLanguage } from '@/src/components/invitation/shared/InviteLanguageContext';
import { ART, buildPalaceContent, monthName, pad2, weekdayName } from './content';
import type { Bilingual, Ceremony, DateParts, PalaceContent, Person } from './content';
import { PAGE_COLOURS } from './ceremonies';
import { mountPalace } from './engine';
import PreviewFrame from './PreviewFrame';
import './palace.css';

const display = Playfair_Display({ subsets: ['latin'], weight: ['400', '500'], variable: '--mp-display', display: 'swap' });
const script = Pinyon_Script({ subsets: ['latin'], weight: '400', variable: '--mp-script', display: 'swap' });
const body = Jost({ subsets: ['latin'], weight: ['400', '500'], variable: '--mp-body', display: 'swap' });
const hindi = Tiro_Devanagari_Hindi({
  subsets: ['devanagari', 'latin'],
  weight: '400',
  variable: '--mp-hindi',
  display: 'swap',
});
const FONTS = [display, script, body, hindi].map((font) => font.variable).join(' ');

/** The artwork is painted in this teal. Any other choice from the template page tints it. */
const ARTWORK_COLOUR = '#0E4D4F';
const DEFAULT_MUSIC = '/templates/mor-pankh/media/music.mp3';

type Translate = (en: string, hi: string) => string;
type Vars = CSSProperties & Record<`--${string}`, string | number>;

interface MorPankhPalaceProps {
  template?: { colors?: { primary?: string } };
  content?: Record<string, any>;
  guestName?: string;
  rsvpComponent?: ReactNode;
  isPreview?: boolean;
}

const VOWEL_SIGN = new RegExp('\\p{M}', 'u');
/** Number of visible characters. Hindi vowel signs do not take their own space. */
const width = (value: string) => Math.max(3, Array.from(value).filter((c) => !VOWEL_SIGN.test(c)).length);
const longestWord = (value: string) => Math.max(...value.split(/\s+/).map(width));

function Heading({ over, children, rule = true }: { over: ReactNode; children: ReactNode; rule?: boolean }) {
  return (
    <div className="mp-hd mp-rv">
      <p>{over}</p>
      <h2>{children}</h2>
      {rule && <img src={`${ART}/rule.webp`} alt="" />}
    </div>
  );
}

/** Two halves of one feather arch: joined at the top on phones, one in each corner on wide screens. */
const Corners = () => (
  <>
    <img className="mp-o mp-co mp-l" src={`${ART}/arch.webp`} alt="" />
    <img className="mp-o mp-co mp-r" src={`${ART}/arch.webp`} alt="" />
  </>
);

/** A pair of peacocks that slide in from both sides along the bottom edge. */
const Peacocks = ({ art }: { art: 'm' | 'b' }) => (
  <>
    <img className="mp-o mp-bi mp-l mp-sl" src={`${ART}/${art}l.webp`} loading="lazy" alt="" />
    <img className="mp-o mp-bi mp-r mp-sr2" src={`${ART}/${art}r.webp`} loading="lazy" alt="" />
  </>
);

/** Latin names rise letter by letter; Hindi letters join up, so a Hindi name rises whole. */
function RisingName({ name, from }: { name: string; from: number }) {
  const parts = /^[\u0020-\u024f]+$/.test(name) ? Array.from(name) : [name];
  return (
    <span className="mp-nm">
      {parts.map((part, i) => (
        <i key={i} aria-hidden="true" style={{ '--i': from + i } as Vars}>
          {part === ' ' ? '\u00a0' : part}
        </i>
      ))}
    </span>
  );
}

/** Splits the invitation line into words that light up while scrolling. The couple's names are coloured. */
function InviteWords({ text, names }: { text: string; names: string[] }) {
  const escaped = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const joiner = '\\s+(?:and|weds|&|और|एवं|व)\\s+';
  const [a, b] = escaped;
  const couple = new RegExp(`${a}${joiner}${b}|${b}${joiner}${a}|${a}|${b}`, 'gi');
  const words: Array<{ word: string; name: boolean }> = [];
  let end = 0;
  const add = (part: string, name: boolean) =>
    part
      .split(/\s+/)
      .filter(Boolean)
      .forEach((word) => words.push({ word, name }));
  for (const match of Array.from(text.matchAll(couple))) {
    // Keep punctuation with the name it follows.
    const tail = text.slice(match.index + match[0].length).match(/^[^\s]*/)?.[0] || '';
    add(text.slice(end, match.index), false);
    add(match[0] + tail, true);
    end = match.index + match[0].length + tail.length;
  }
  add(text.slice(end), false);
  return (
    <>
      {words.map(({ word, name }, i) => (
        <span key={`${i}-${word}`} className={name ? 'mp-g' : undefined}>
          {word}{' '}
        </span>
      ))}
    </>
  );
}

function Countdown({ target, t }: { target: number; t: Translate }) {
  // Starts empty so that the server and the browser render the same markup.
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.floor((target - Date.now()) / 1000));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [target]);
  if (left === null || left <= 0) return null;
  const parts: Array<[number, string]> = [
    [Math.floor(left / 86400), t('days', 'दिन')],
    [Math.floor(left / 3600) % 24, t('hours', 'घंटे')],
    [Math.floor(left / 60) % 60, t('minutes', 'मिनट')],
    [left % 60, t('seconds', 'सेकंड')],
  ];
  return (
    <div id="mp-count" role="timer" aria-label={t('Countdown to the wedding', 'विवाह में बचा समय')}>
      {parts.map(([value, label]) => (
        <div key={label}>
          <b>{pad2(value)}</b>
          {label}
        </div>
      ))}
    </div>
  );
}

/** The start of the wedding in Indian time, or of the day when no exact time is known. */
function weddingMoment(date: DateParts, ceremonies: Ceremony[]): number {
  const clock = ceremonies.find((c) => c.kind === 'vivaah')?.time.match(/^(\d{1,2}):(\d{2})\s*(am|pm)/i);
  const hour = clock ? (Number(clock[1]) % 12) + (/pm/i.test(clock[3]) ? 12 : 0) : 0;
  return Date.UTC(date.year, date.month - 1, date.day, hour, clock ? Number(clock[2]) : 0) - 5.5 * 3600 * 1000;
}

function Portrait({ person, side, t, hi }: { person: Person; side: 'groom' | 'bride'; t: Translate; hi: boolean }) {
  const groom = side === 'groom';
  return (
    <div className="mp-pr" id={`section-${side}-family`}>
      <div className="mp-ph mp-rv" style={{ '--dl': groom ? '0s' : '.2s' } as Vars}>
        {person.photo ? (
          <img src={person.photo} alt={person.fullName} />
        ) : (
          <span className="mp-mono" aria-hidden="true">
            {Array.from(person.name.en)[0]}
          </span>
        )}
        <img src={`${ART}/ring.webp`} alt="" />
      </div>
      <p className="mp-kk mp-rv">{groom ? t('The Groom’s Family', 'वर पक्ष') : t('The Bride’s Family', 'वधू पक्ष')}</p>
      <h3 className="mp-rv">{hi && person.fullName === person.name.en ? person.name.hi : person.fullName}</h3>
      {person.parents ? (
        <p className="mp-par mp-rv">
          {groom ? t('son of', 'सुपुत्र') : t('daughter of', 'सुपुत्री')}
          <b>{person.parents}</b>
        </p>
      ) : (
        <span />
      )}
      {person.grandparents ? (
        <p className="mp-par mp-rv">
          {groom ? t('grandson of', 'सुपौत्र') : t('granddaughter of', 'सुपौत्री')}
          <b>{person.grandparents}</b>
        </p>
      ) : (
        <span />
      )}
    </div>
  );
}

function CeremonyPage({
  ceremony,
  index,
  total,
  t,
  pick,
}: {
  ceremony: Ceremony;
  index: number;
  total: number;
  t: Translate;
  pick: (value: Bilingual) => string;
}) {
  const name = pick(ceremony.name);
  const [edge, middle] = PAGE_COLOURS[ceremony.kind];
  const facts: Array<[string, ReactNode]> = [];
  if (pick(ceremony.day)) facts.push([t('Day', 'दिन'), pick(ceremony.day)]);
  if (ceremony.time) facts.push([t('Time', 'समय'), ceremony.time]);
  if (ceremony.venue) {
    facts.push([
      t('Place', 'स्थान'),
      ceremony.mapsUrl ? (
        <a key="map" href={ceremony.mapsUrl} target="_blank" rel="noopener noreferrer">
          {ceremony.venue}
        </a>
      ) : (
        ceremony.venue
      ),
    ]);
  }
  if (ceremony.dress) {
    facts.push([
      t('Dress', 'पहनावा'),
      <span key="dress">
        {ceremony.swatches.map((colour) => (
          <i key={colour} style={{ background: colour }} />
        ))}
        {ceremony.dress}
      </span>,
    ]);
  }
  return (
    <article
      className="mp-cer"
      data-kind={ceremony.kind}
      style={
        {
          '--c': edge,
          '--c2': middle,
          '--ox': index % 2 ? '74%' : '66%',
          // Up to 16 characters stay on one line; longer names wrap between words.
          '--mp-word': width(name) <= 16 ? width(name) : longestWord(name),
          '--mp-title': width(name),
        } as Vars
      }
    >
      <canvas className="mp-sc" aria-hidden="true" />
      <div className="mp-cg">
        <div className="mp-ct">
          {total > 1 && <p className="mp-n">{t(`Celebration ${index + 1} of ${total}`, `उत्सव ${index + 1} / ${total}`)}</p>}
          <h3>{name}</h3>
          {ceremony.note ? <p className="mp-cnote">{ceremony.note}</p> : <p className="mp-tag">{pick(ceremony.tagline)}</p>}
          {facts.length > 0 && (
            <dl>
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <button type="button" className="mp-pill mp-line mp-act">
            {pick(ceremony.action)}
          </button>
        </div>
      </div>
    </article>
  );
}

const Chevron = ({ path }: { path: string }) => (
  <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d={path} />
  </svg>
);

/** The dashboard and the template page show the form without a guest or a server behind it. */
function sampleRsvp(page: PalaceContent, content: Record<string, any>) {
  return (
    <GuestRsvpForm
      key={page.ceremonies.map((c) => c.name.en).join('|')}
      invitation={
        {
          slug: '',
          bride_name: page.bride.name.en,
          groom_name: page.groom.name.en,
          venue_name: page.venue.name.en,
          wedding_date: content.weddingDate || null,
          events: page.ceremonies.map((c) => ({ name: c.name.en, name_hi: c.name.hi })),
          guest: null,
        } as any
      }
      demoMode
      rsvpDeadline={page.rsvpDeadline}
    />
  );
}

function PalacePage({
  template,
  content = {},
  guestName,
  rsvpComponent,
  isPreview = false,
  gotoId,
}: MorPankhPalaceProps & { gotoId?: { id: string } | null }) {
  const { lang } = useInviteLanguage();
  const hi = lang === 'hi';
  const t: Translate = (en, hiText) => (hi ? hiText : en);
  const pick = (value: Bilingual) => (hi ? value.hi : value.en);

  const page = useMemo(() => buildPalaceContent(content, isPreview), [content, isPreview]);
  const { groom, bride, date, venue, ceremonies, photos } = page;

  const rootRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const engineRef = useRef<ReturnType<typeof mountPalace> | null>(null);
  const openedRef = useRef(false);
  const [won, setWon] = useState(false);
  const [activeCeremony, setActiveCeremony] = useState(0);
  const [activePhoto, setActivePhoto] = useState(0);
  const [playing, setPlaying] = useState(false);

  const music = content.musicChoice === 'none' ? '' : content.musicMeta?.audio_url || content.audioTrack || DEFAULT_MUSIC;
  const play = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.5;
    audio.play().then(
      () => setPlaying(true),
      () => setPlaying(false),
    );
  };
  const toggleMusic = () => {
    if (!playing) return play();
    audioRef.current?.pause();
    setPlaying(false);
  };

  // The motion code measures and animates these pages, so it starts again when their number or kind changes.
  const structure = [
    Boolean(date),
    photos.length,
    ceremonies.map((c) => c.kind).join(),
    page.families.length > 0,
    Boolean(venue.name.en || venue.address),
  ].join('|');
  const latest = useRef({ play });
  latest.current = { play };
  useEffect(() => {
    if (!rootRef.current) return undefined;
    const engine = mountPalace(rootRef.current, {
      startOpen: openedRef.current,
      onOpen: (byTap: boolean) => {
        openedRef.current = true;
        if (byTap) latest.current.play();
      },
      onReveal: () => setWon(true),
      onScene: setActiveCeremony,
      onPhoto: setActivePhoto,
    });
    engineRef.current = engine;

    // Save battery while a preview is scrolled out of view.
    const watcher = new IntersectionObserver(([entry]) => engine.setPaused(!entry.isIntersecting));
    watcher.observe(rootRef.current.ownerDocument.defaultView?.frameElement || rootRef.current);
    return () => {
      watcher.disconnect();
      engine.destroy();
      engineRef.current = null;
    };
  }, [structure]);

  useEffect(() => {
    if (gotoId) engineRef.current?.goTo(gotoId.id);
  }, [gotoId]);

  const guest = (guestName || '').replace(/^(namaste|नमस्ते)[,\s]+/i, '').trim();
  const couple = t(`${groom.name.en} and ${bride.name.en}`, `${groom.name.hi} और ${bride.name.hi}`);
  const invite = pick(page.invite);
  const names = [pick(groom.name), pick(bride.name)];
  const nameLength = Math.max(...names.map(width));
  const vivaah = ceremonies.findIndex((c, i) => i > 0 && c.kind === 'vivaah');
  const showVenue = Boolean(venue.name.en || venue.address || page.travel || page.stay);
  const tint = template?.colors?.primary;
  const tinted = Boolean(tint && tint.toUpperCase() !== ARTWORK_COLOUR);
  const isDemo = String(content.id || '').startsWith('demo-');
  const photo = photos[activePhoto] || photos[0];

  const rsvpProps = {
    variant: 'mor-pankh-palace',
    onSubmitted: (name: string) => engineRef.current?.sendLantern(name),
  };
  const rsvp = isValidElement(rsvpComponent)
    ? cloneElement(rsvpComponent as ReactElement<any>, rsvpProps)
    : cloneElement(sampleRsvp(page, content), rsvpProps as any);

  return (
    <div
      ref={rootRef}
      className={`mpp ${FONTS}`}
      lang={lang}
      data-tint={tinted ? '' : undefined}
      data-demo={isDemo ? '' : undefined}
      data-single={ceremonies.length < 2 ? '' : undefined}
      style={{ '--mp-len': nameLength, '--mp-n': Math.max(1, ceremonies.length), '--mp-tint': tint || ARTWORK_COLOUR } as Vars}
    >
      {page.sample || content.id === 'sample-mor-pankh' ? <div id="mp-mark" aria-hidden="true" /> : null}
      <canvas id="mp-rain" aria-hidden="true" />
      {music && (
        <>
          <audio ref={audioRef} src={music} loop preload="none" onPause={() => setPlaying(false)} />
          <button
            type="button"
            id="mp-music"
            className="mp-rb"
            onClick={toggleMusic}
            aria-label={playing ? t('Pause music', 'संगीत रोकें') : t('Play music', 'संगीत बजाएँ')}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 18V5l11-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="17" cy="16" r="3" />
              {!playing && <path d="M2 2l20 20" />}
            </svg>
          </button>
        </>
      )}

      <section id="mp-cover" aria-label={t('Welcome', 'स्वागत')}>
        <span id="section-cover" className="mp-anchor" />
        <div id="mp-stage">
          <div className="mp-z" id="mp-sky" data-z="60" />
          <canvas id="mp-lan" aria-hidden="true" />
          <div className="mp-z" id="mp-names" data-z="13">
            <h1 className="mp-nm1" aria-label={t(`${names[0]} weds ${names[1]}`, `${names[0]} संग ${names[1]}`)}>
              <RisingName key={names[0]} name={names[0]} from={0} />
              <span className="mp-we" aria-hidden="true">
                {t('weds', 'संग')}
              </span>
              <RisingName key={`b-${names[1]}`} name={names[1]} from={Array.from(names[0]).length} />
            </h1>
          </div>
          <div className="mp-z" id="mp-world" data-z="10">
            <img src={`${ART}/palace.webp`} alt={t('A golden palace beside a lake at night', 'रात में झील किनारे सुनहरा महल')} />
            <canvas id="mp-water" aria-hidden="true" />
            {tinted && <div className="mp-wash" />}
          </div>
          <canvas id="mp-aisle" aria-hidden="true" />
          <img
            id="mp-duo"
            src={`${ART}/couple.webp`}
            alt={t('A bride and groom walk hand in hand towards the palace', 'दूल्हा और दुल्हन हाथ थामे महल की ओर चलते हुए')}
          />
          <div className="mp-z" data-z="5.2">
            <img className="mp-o mp-lt2 mp-l" src={`${ART}/ll.webp`} alt="" />
            <img className="mp-o mp-lt2 mp-r" src={`${ART}/lr.webp`} alt="" />
          </div>
          <div className="mp-z" data-z="4">
            <img className="mp-o mp-pk mp-l" src={`${ART}/pl.webp`} alt="" />
            <img className="mp-o mp-pk mp-r" src={`${ART}/pr.webp`} alt="" />
          </div>
          <div className="mp-z" data-z="2.6">
            <img className="mp-o mp-fe mp-l" src={`${ART}/fl.webp`} alt="" />
            <img className="mp-o mp-fe mp-r" src={`${ART}/fr.webp`} alt="" />
          </div>
          <div id="mp-when">
            {date && (
              <p>
                <b>
                  {date.day} {pick(monthName(date))} {date.year}
                </b>
                <span>{pick(weekdayName(date))}</span>
              </p>
            )}
            {venue.name.en && (
              <p>
                <b>{pick(venue.short)}</b>
                {venue.place && <span>{venue.place}</span>}
              </p>
            )}
          </div>
          <canvas id="mp-tor" aria-hidden="true" />
          <div id="mp-night" />
          <div id="mp-flame" />
          <div id="mp-gan">
            <img src={`${ART}/gan.webp`} alt="Shri Ganesha" />
            <p lang="hi">॥ श्री गणेशाय नमः ॥</p>
            <p id="mp-kick">{t('The wedding of', 'शुभ विवाह')}</p>
          </div>
          <p id="mp-come">{t('Come, walk with us', 'आइए, हमारे साथ चलिए')}</p>
          <div id="mp-ask">
            {guest && <p className="mp-guest">{t(`Namaste, ${guest}`, `नमस्ते, ${guest}`)}</p>}
            <p>
              {t(`${couple} are getting married. Will you light the first lamp?`, `${couple} का विवाह है। पहला दीप आप जलाइए।`)}
            </p>
            <button type="button" className="mp-pill mp-gold" id="mp-inv">
              {t('Light the first lamp', 'पहला दीप जलाएँ')}
            </button>
          </div>
          <button type="button" className="mp-pill mp-line" id="mp-down">
            <span>{t('Walk inside', 'भीतर चलें')}</span> <Chevron path="M3 6l6 6 6-6" />
          </button>
          <div id="mp-door" />
        </div>
      </section>

      <div data-after-opening>
        <section className="mp-pg mp-lightp" id="mp-invite">
          <span id="section-invitation" className="mp-anchor" />
          <Corners />
          <img className="mp-o mp-lamp" src={`${ART}/lamp.webp`} alt="" />
          <div className="mp-in1">
            <p className="mp-hi mp-rv" lang="hi">
              {page.shloka}
            </p>
            {guest && <p className="mp-dear mp-rv">{t(`Dear ${guest},`, `आदरणीय ${guest},`)}</p>}
            <h2 id="mp-say" style={{ '--mp-say': Math.min(1, Math.sqrt(150 / invite.length)) } as Vars}>
              <InviteWords key={lang} text={invite} names={names} />
            </h2>
          </div>
          <Peacocks art="m" />
        </section>

        {date && (
          <section className="mp-pg mp-dark" id="mp-date">
            <span id="section-date" className="mp-anchor" />
            <div className="mp-in1">
              <Heading
                over={
                  won
                    ? t('Come celebrate with us', 'हमारे साथ मनाइए')
                    : t('Scratch the gold to find it', 'सुनहरी परत को उँगली से खुरचें')
                }
              >
                {t('Save the Date', 'शुभ तिथि')}
              </Heading>
              <div className="mp-foils mp-rv" style={{ '--dl': '.2s' } as Vars}>
                <div>
                  <b>{pad2(date.day)}</b>
                  <small>{pick(weekdayName(date))}</small>
                  <canvas aria-hidden="true" />
                </div>
                <div>
                  <b>{pad2(date.month)}</b>
                  <small>{pick(monthName(date))}</small>
                  <canvas aria-hidden="true" />
                </div>
                <div>
                  <b>{pad2(date.year % 100)}</b>
                  <small>{date.year}</small>
                  <canvas aria-hidden="true" />
                </div>
              </div>
              <div id="mp-under">
                <button type="button" className={`mp-pill mp-line mp-sw2${won ? ' mp-off' : ''}`} id="mp-rev" disabled={won}>
                  {t('or tap to reveal', 'या यहाँ छुएँ')}
                </button>
                <div className={`mp-sw2${won ? '' : ' mp-off'}`}>
                  <Countdown target={weddingMoment(date, ceremonies)} t={t} />
                  {page.calendar && (
                    <div className="mp-links">
                      <a className="mp-pill mp-line" href={page.calendar.ics} download="wedding.ics">
                        {t('Add to calendar', 'कैलेंडर में जोड़ें')}
                      </a>
                      <a className="mp-pill mp-line" href={page.calendar.google} target="_blank" rel="noopener noreferrer">
                        {t('Google Calendar', 'गूगल कैलेंडर')}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <Peacocks art="b" />
          </section>
        )}

        <section className="mp-pg mp-lightp" id="mp-couple">
          <span id="section-couple" className="mp-anchor" />
          <Corners />
          <div className="mp-in1">
            <Heading over={t('With love and blessings', 'स्नेह और आशीर्वाद सहित')}>
              {t('The Groom and the Bride', 'वर और वधू')}
            </Heading>
            <div className="mp-pair">
              <svg id="mp-thr" viewBox="0 0 600 260" aria-hidden="true">
                <path pathLength="1" d="M0 90C120 190 180 20 300 130S480 190 600 90" />
                <path pathLength="1" d="M0 100C110 40 200 220 300 130S500 40 600 100" />
              </svg>
              <Portrait person={groom} side="groom" t={t} hi={hi} />
              <img className="mp-knot" src={`${ART}/lot.webp`} alt="" />
              <Portrait person={bride} side="bride" t={t} hi={hi} />
            </div>
          </div>
        </section>

        {photos.length > 0 && (
          <section className="mp-pg mp-dark" id="mp-gallery">
            <span id="section-gallery" className="mp-anchor" />
            <div className="mp-in1">
              <Heading
                rule={false}
                over={
                  page.storySubtitle ||
                  (photos.length > 1
                    ? t('Turn the ring, tap to look closer', 'घुमाइए और छूकर बड़ा देखिए')
                    : t('Tap to look closer', 'छूकर बड़ा देखिए'))
                }
              >
                {t('Our Story', 'हमारी कहानी')}
              </Heading>
              <div id="mp-ring3">
                {photos.map(({ src, caption }, i) => (
                  <button type="button" className="mp-fm" key={`${i}-${src}`} aria-label={pick(caption)}>
                    <span className="mp-win">
                      <img src={src} alt="" loading="lazy" draggable={false} />
                    </span>
                    <img src={`${ART}/gf.webp`} alt="" draggable={false} />
                  </button>
                ))}
              </div>
              <p id="mp-capt" aria-live="polite">
                {pick(photo.caption)}
              </p>
              {photos.length > 1 && (
                <div className="mp-nav">
                  <button type="button" className="mp-rb" id="mp-cp" aria-label={t('Previous photo', 'पिछली तस्वीर')}>
                    <Chevron path="M12 3L6 9l6 6" />
                  </button>
                  <button type="button" className="mp-rb" id="mp-cn" aria-label={t('Next photo', 'अगली तस्वीर')}>
                    <Chevron path="M6 3l6 6-6 6" />
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {ceremonies.length > 0 && (
          <section id="mp-cers" aria-label={t('The celebrations', 'समारोह')}>
            <span id="section-haldi-sangeet" className="mp-anchor" />
            {vivaah > 0 && (
              <span
                id="section-vivaah-reception"
                className="mp-anchor"
                style={{ top: `calc((100% - 100svh) * ${((0.94 * vivaah) / (ceremonies.length - 1)).toFixed(4)} + 2px)` }}
              />
            )}
            <div id="mp-cs">
              {ceremonies.map((ceremony, i) => (
                <CeremonyPage key={ceremony.key} ceremony={ceremony} index={i} total={ceremonies.length} t={t} pick={pick} />
              ))}
              {ceremonies.length > 1 && (
                <div id="mp-tabs">
                  {ceremonies.map((ceremony, i) => (
                    <button
                      type="button"
                      key={ceremony.key}
                      className={i === activeCeremony ? 'mp-on' : undefined}
                      aria-current={i === activeCeremony}
                    >
                      {pick(ceremony.name)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {showVenue && (
          <section className="mp-pg mp-lightp" id="mp-venue">
            <span id="section-venue" className="mp-anchor" />
            <Corners />
            <div className="mp-in1">
              <Heading over={t('All roads lead here', 'सब रास्ते यहीं आते हैं')}>{t('Venue and Journey', 'स्थान और यात्रा')}</Heading>
              <div className="mp-vg">
                <div className="mp-map mp-rv">
                  <img
                    src={venue.photo || `${ART}/scene.webp`}
                    loading="lazy"
                    alt={venue.photo ? venue.name.en : t('Painting of a palace on a lake at night', 'झील किनारे महल का चित्र')}
                  />
                </div>
                <div className="mp-vt mp-rv" style={{ '--dl': '.2s' } as Vars}>
                  {venue.name.en && <h3>{pick(venue.name)}</h3>}
                  {venue.address && venue.address !== venue.name.en && <address>{venue.address}</address>}
                  {venue.mapsUrl && (
                    <a className="mp-pill" href={venue.mapsUrl} target="_blank" rel="noopener noreferrer">
                      {t('Open in maps', 'नक्शे में देखें')}
                    </a>
                  )}
                  {(page.travel || page.stay) && (
                    <div className="mp-trip">
                      {page.travel && (
                        <div>
                          <h4>{t('Travel', 'यात्रा')}</h4>
                          <p>{pick(page.travel)}</p>
                        </div>
                      )}
                      {page.stay && (
                        <div>
                          <h4>{t('Stay', 'ठहरना')}</h4>
                          <p>{pick(page.stay)}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {page.families.length > 0 && (
          <section className="mp-pg mp-dark" id="mp-kin">
            <span id="section-compliments" className="mp-anchor" />
            <div className="mp-in1">
              <Heading over={t('With best compliments from', 'दर्शनाभिलाषी')}>{t('Our Families', 'हमारे परिवार')}</Heading>
              <ul className="mp-kins mp-rv">
                {page.families.map(({ name, relation }, i) => (
                  <li key={`${i}-${name}`}>
                    <div className="mp-bud" />
                    {name}
                    {relation && <small>{relation}</small>}
                  </li>
                ))}
              </ul>
            </div>
            <Peacocks art="m" />
          </section>
        )}

        <section className="mp-pg mp-lightp" id="mp-rsvp">
          <Corners />
          <div className="mp-in1 mp-rg">
            <div className="mp-nt mp-rv" id="section-note">
              <h2>{t('A Note From Us', 'हमारी ओर से')}</h2>
              {page.note.map((paragraph, i) => (
                <p key={i}>{pick(paragraph)}</p>
              ))}
              <p className="mp-sg">{couple}</p>
              <img src={`${ART}/lotus.webp`} loading="lazy" alt="" />
            </div>
            <div className="mp-rv" id="section-rsvp" style={{ '--dl': '.2s' } as Vars}>
              {rsvp}
            </div>
          </div>
        </section>

        <section className="mp-pg" id="mp-end">
          <span id="section-final-greeting" className="mp-anchor" />
          <div className="mp-sk" />
          <img className="mp-pal" src={`${ART}/palace.webp`} loading="lazy" alt="" />
          <canvas id="mp-water2" aria-hidden="true" />
          {tinted && <div className="mp-wash" />}
          <canvas id="mp-lan2" aria-hidden="true" />
          <div className="mp-in1">
            <h2 className="mp-rv">{t('Your Presence Means the World to Us', 'आपका आना हमारे लिए सब कुछ है')}</h2>
            <p className="mp-hash mp-rv" style={{ '--dl': '.2s', '--mp-tag': page.hashtag.length } as Vars}>
              {page.hashtag}
            </p>
          </div>
          <div className="mp-lk">
            <button type="button" className="mp-pill mp-gold" id="mp-rel">
              {t('Release a lantern', 'एक दीप छोड़ें')}
            </button>
            {page.instagramUrl && (
              <a className="mp-pill mp-line" href={page.instagramUrl} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            )}
            {page.phone && (
              <a className="mp-pill mp-line" href={`tel:${page.phone.replace(/[^\d+]/g, '')}`}>
                {t('Call the family', 'परिवार को फ़ोन करें')}
              </a>
            )}
            {venue.mapsUrl && (
              <a className="mp-pill mp-line" href={venue.mapsUrl} target="_blank" rel="noopener noreferrer">
                {t('Find the venue', 'स्थान देखें')}
              </a>
            )}
          </div>
          {page.hostedBy && (
            <p className="mp-ft">
              {t(`Hosted with love by the ${page.hostedBy}`, `स्नेह सहित, ${page.hostedBy}`)}
            </p>
          )}
        </section>
      </div>

      {photo && (
        <dialog id="mp-big" aria-label={pick(photo.caption)}>
          <img src={photo.src} alt={pick(photo.caption)} />
          <p>{pick(photo.caption)}</p>
          <button type="button" className="mp-pill" id="mp-shut">
            {t('Close', 'बंद करें')}
          </button>
        </dialog>
      )}
    </div>
  );
}

/**
 * Mor Pankh: the guest lights the first lamp, the palace wakes up, and scrolling
 * walks them inside. Takes the same props as the classic design.
 */
export default function MorPankhPalace(props: MorPankhPalaceProps) {
  // The opening needs a whole screen. Inside the dashboard and the template page
  // the invitation is one part of a longer page, so there it gets its own frame.
  if (props.isPreview && !props.rsvpComponent) {
    return <PreviewFrame>{(gotoId) => <PalacePage {...props} gotoId={gotoId} />}</PreviewFrame>;
  }
  return <PalacePage {...props} />;
}

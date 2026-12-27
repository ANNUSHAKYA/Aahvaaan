'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Laila, Rozha_One } from 'next/font/google';
import { useInviteLanguage } from '@/src/components/invitation/shared/InviteLanguageContext';
import JharokhaFrame from '@/src/components/invitation/shared/JharokhaFrame';
import LanternTimeline from '@/src/components/invitation/shared/LanternTimeline';
import type { PublicInvitation } from '@/lib/invitations/public';
import { ART, buildGulbahaarContent, longDate, pad2 } from './content';
import type { Bilingual, Ceremony, CeremonyKind, DateParts, GulbahaarContent, Person } from './content';
import { mountGulbahaar } from './engine';
import GulbahaarRsvpForm from './GulbahaarRsvpForm';
import PreviewFrame from './PreviewFrame';
import type { Goto } from './PreviewFrame';
import './gulbahaar.css';

const display = Rozha_One({
  subsets: ['latin', 'devanagari'],
  weight: '400',
  variable: '--gb-display',
  display: 'swap',
});
const body = Laila({
  subsets: ['latin', 'devanagari'],
  weight: ['400', '500', '600'],
  variable: '--gb-body',
  display: 'swap',
});
const FONTS = `${display.variable} ${body.variable}`;

type Vars = CSSProperties & Record<`--${string}`, string | number>;
type Engine = ReturnType<typeof mountGulbahaar>;

export interface GulbahaarInvitationProps {
  content?: Record<string, any>;
  guestName?: string;
  /** The record that replies belong to. Left out in the demo and in previews. */
  invitation?: PublicInvitation;
  isPreview?: boolean;
  /** Leaves room for the button that the demo page keeps at the bottom of the screen. */
  isDemo?: boolean;
}

/** The scalloped window that every ceremony sits in. The same shape is a mask in the stylesheet. */
const WINDOW =
  'M0 130V52c0-6 6-7 6-13-1-8 7-12 12-14 1-8 9-12 15-12 4-8 12-8 17-13 5 5 13 5 17 13 6 0 14 4 15 12 5 2 13 6 12 14 0 6 6 7 6 13v78z';

const SCENES: Record<CeremonyKind, { art: string; colour: string; focus?: string; cutOut?: boolean }> = {
  ring: { art: 'ring', colour: '#9acfe3' },
  mehendi: { art: 'mehendi', colour: '#a4cd86' },
  haldi: { art: 'haldi', colour: '#fcc33c' },
  sangeet: { art: 'sangeet', colour: '#cf1c72' },
  vivaah: { art: 'vivaah', colour: '#ee6d4a' },
  reception: { art: 'reception', colour: '#5a1b46', focus: '88%' },
  puja: { art: 'ganesha', colour: '#f7d9a8', cutOut: true },
  other: { art: 'urli', colour: '#f3b8c6', cutOut: true },
};

const COUNT_WORDS: Bilingual[] = [
  { en: '', hi: '' },
  { en: 'One', hi: 'एक' },
  { en: 'Two', hi: 'दो' },
  { en: 'Three', hi: 'तीन' },
  { en: 'Four', hi: 'चार' },
  { en: 'Five', hi: 'पाँच' },
  { en: 'Six', hi: 'छह' },
  { en: 'Seven', hi: 'सात' },
  { en: 'Eight', hi: 'आठ' },
  { en: 'Nine', hi: 'नौ' },
  { en: 'Ten', hi: 'दस' },
];

const WISHES: Bilingual[] = [
  { en: 'May you always share the last jalebi.', hi: 'आख़िरी जलेबी हमेशा आधी-आधी हो।' },
  { en: 'May every argument end in chai.', hi: 'हर नोक-झोंक चाय पर ख़त्म हो।' },
  { en: 'May your home be loud with laughter.', hi: 'आपका घर हँसी से गूँजता रहे।' },
  { en: 'May you grow old and stay silly.', hi: 'उम्र बढ़े, पर शरारतें न घटें।' },
  { en: 'May the road always lead to each other.', hi: 'हर रास्ता एक-दूसरे तक पहुँचे।' },
];

/** The seven steps of the saptapadi, one for each lamp. */
const VOWS: Array<{ name: Bilingual; line: Bilingual }> = [
  {
    name: { en: 'Nourishment', hi: 'अन्न' },
    line: { en: 'We will feed each other well', hi: 'हम एक-दूसरे का पोषण करेंगे' },
  },
  {
    name: { en: 'Strength', hi: 'शक्ति' },
    line: { en: 'We will be strong together', hi: 'हम साथ मिलकर मज़बूत रहेंगे' },
  },
  {
    name: { en: 'Prosperity', hi: 'समृद्धि' },
    line: { en: 'We will build with honest hands', hi: 'हम मेहनत से घर बनाएँगे' },
  },
  {
    name: { en: 'Happiness', hi: 'सुख' },
    line: { en: 'We will make room for joy', hi: 'हम ख़ुशियों को जगह देंगे' },
  },
  {
    name: { en: 'Family', hi: 'परिवार' },
    line: { en: 'We will care for all who are ours', hi: 'हम अपनों का ध्यान रखेंगे' },
  },
  {
    name: { en: 'Health', hi: 'स्वास्थ्य' },
    line: { en: 'We will stay through every season', hi: 'हम हर मौसम में साथ रहेंगे' },
  },
  {
    name: { en: 'Friendship', hi: 'मित्रता' },
    line: { en: 'We will always be friends first', hi: 'हम सबसे पहले दोस्त रहेंगे' },
  },
];
const LAMP_NOTES = [784, 880, 988, 1175, 1319, 1568, 1760];

const VOWEL_SIGN = new RegExp('\\p{M}', 'u');
/** Number of visible characters. Hindi vowel signs do not take their own space. */
const width = (value: string) => Math.max(4, Array.from(value).filter((c) => !VOWEL_SIGN.test(c)).length);

const Arrow = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <path d={back ? 'M12 3L6 9l6 6' : 'M6 3l6 6-6 6'} />
  </svg>
);

const PETAL_MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const PETAL_MONTHS_HI = [
  'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
  'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर',
];

/**
 * Large layered CSS/SVG rose where tapping petals one by one reveals Date, Month, and Year.
 */
function RosePetalReveal({
  date,
  petalsOpen,
  onTogglePetal,
  onOpenAll,
  revealed,
  hi,
  t,
}: {
  date: DateParts;
  petalsOpen: [boolean, boolean, boolean];
  onTogglePetal: (idx: 0 | 1 | 2) => void;
  onOpenAll: () => void;
  revealed: boolean;
  hi: boolean;
  t: (en: string, hi: string) => string;
}) {
  const monthLabel = hi ? PETAL_MONTHS_HI[date.month - 1] : PETAL_MONTHS_EN[date.month - 1];
  const cards: Array<{
    idx: 0 | 1 | 2;
    prompt: string;
    value: string;
    sub: string;
    rotate: string;
  }> = [
    {
      idx: 0,
      prompt: t('First petal', 'पहली पंखुड़ी'),
      value: pad2(date.day),
      sub: t('Date', 'तारीख़'),
      rotate: '-14deg',
    },
    {
      idx: 1,
      prompt: t('Second petal', 'दूसरी पंखुड़ी'),
      value: monthLabel,
      sub: t('Month', 'महीना'),
      rotate: '0deg',
    },
    {
      idx: 2,
      prompt: t('Third petal', 'तीसरी पंखुड़ी'),
      value: String(date.year),
      sub: t('Year', 'वर्ष'),
      rotate: '14deg',
    },
  ];

  return (
    <div className="gb-rose-stage">
      {/* Decorative SVG Rose Bloom Canopy */}
      <svg
        viewBox="0 0 260 150"
        className="w-60 sm:w-72 mx-auto -mb-5 drop-shadow-[0_10px_22px_rgba(40,5,24,0.45)]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="gbRoseCore" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#FFE0EC" />
            <stop offset="55%" stopColor="#E12874" />
            <stop offset="100%" stopColor="#7C0B3B" />
          </radialGradient>
        </defs>
        {/* Outer rose petals */}
        <path d="M130 132 C72 132, 34 95, 42 52 C52 24, 90 22, 130 48 C170 22, 208 24, 218 52 C226 95, 188 132, 130 132 Z" fill="#9E124E" stroke="#F3CF83" strokeWidth="1.5" />
        <path d="M130 124 C86 124, 62 94, 72 60 C84 36, 110 38, 130 58 C150 38, 176 36, 188 60 C198 94, 174 124, 130 124 Z" fill="url(#gbRoseCore)" stroke="#F3CF83" strokeWidth="1.5" />
        {/* Inner spiral bud */}
        <path d="M130 105 C106 105, 94 86, 102 68 C112 52, 148 52, 158 68 C166 86, 154 105, 130 105 Z" fill="#D11A66" stroke="#FFE6A6" strokeWidth="1.4" />
        <path d="M116 78 C122 65, 140 66, 142 80 C143 90, 124 94, 121 84" fill="none" stroke="#FFE6A6" strokeWidth="1.6" strokeLinecap="round" />
        {/* Stem & leaves */}
        <path d="M130 130 V148" stroke="#F3CF83" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M130 140 C112 136, 102 126, 94 134 C102 144, 116 146, 130 142 Z" fill="#2E6B47" stroke="#F3CF83" strokeWidth="1" />
        <path d="M130 140 C148 136, 158 126, 166 134 C158 144, 144 146, 130 142 Z" fill="#2E6B47" stroke="#F3CF83" strokeWidth="1" />
      </svg>

      {/* Interactive Date/Month/Year Petals */}
      <div className="gb-petal-row" role="group" aria-label={t('Wedding date petals', 'विवाह तिथि की पंखुड़ियाँ')}>
        {cards.map((card) => {
          const isOpen = petalsOpen[card.idx];
          return (
            <button
              key={card.sub}
              type="button"
              onClick={() => onTogglePetal(card.idx)}
              aria-pressed={isOpen}
              style={{ '--tilt': card.rotate } as Vars}
              className={`gb-petal-btn${isOpen ? ' gb-petal-open' : ''}`}
            >
              <span className="gb-petal-face">
                {isOpen ? (
                  <>
                    <small>{card.sub}</small>
                    <strong>{card.value}</strong>
                  </>
                ) : (
                  <>
                    <span className="gb-petal-bud" aria-hidden="true">❀</span>
                    <small>{t('Tap petal', 'छुएँ')}</small>
                    <span>{card.prompt}</span>
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {!revealed && (
        <button type="button" onClick={onOpenAll} className="gb-petal-all">
          {t('Open all three petals', 'तीनों पंखुड़ियाँ खोलें')}
        </button>
      )}
    </div>
  );
}

function Countdown({ target, t }: { target: number; t: (en: string, hi: string) => string }) {
  const [left, setLeft] = useState(() => Math.floor((target - Date.now()) / 1000));
  useEffect(() => {
    const timer = setInterval(() => setLeft(Math.floor((target - Date.now()) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [target]);
  if (left <= 0) return null;
  const parts: Array<[number, string]> = [
    [Math.floor(left / 86400), t('days', 'दिन')],
    [Math.floor(left / 3600) % 24, t('hours', 'घंटे')],
    [Math.floor(left / 60) % 60, t('minutes', 'मिनट')],
    [left % 60, t('seconds', 'सेकंड')],
  ];
  return (
    <div id="gb-cnt" role="timer" aria-label={t('Countdown to the wedding', 'विवाह में बचा समय')}>
      {parts.map(([value, label]) => (
        <div key={label}>
          <b>{value}</b>
          {label}
        </div>
      ))}
    </div>
  );
}

function Relation({ child, elders }: { child: string; elders: string }) {
  if (!elders) return null;
  return (
    <p>
      {child}
      <b>{elders}</b>
    </p>
  );
}

function CeremonyWindow({
  ceremony,
  t,
  pick,
}: {
  ceremony: Ceremony;
  t: (en: string, hi: string) => string;
  pick: (value: Bilingual) => string;
}) {
  const scene = SCENES[ceremony.kind];
  const name = pick(ceremony.name);
  const picture = <img src={`${ART}/${scene.art}.webp`} alt="" loading="lazy" />;
  return (
    <article className="gb-jh">
      <button
        type="button"
        className="gb-sill"
        aria-label={t(`Open or close the ${name} window`, `${name} की खिड़की खोलिए या बंद कीजिए`)}
        style={{ '--c': scene.colour, '--x': scene.focus || '50%' } as Vars}
      >
        <span className="gb-art">{scene.cutOut ? <span className="gb-blank">{picture}</span> : picture}</span>
        <svg viewBox="0 0 100 130" preserveAspectRatio="none" aria-hidden="true">
          <path
            d={WINDOW}
            stroke="#fff"
            strokeWidth="16"
            vectorEffect="non-scaling-stroke"
            style={{ filter: 'drop-shadow(0 8px 9px rgba(107,15,60,.35))' }}
          />
          <path d={WINDOW} stroke="#d9a441" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="gb-sh gb-a" />
        <span className="gb-sh gb-z" />
      </button>
      <div className="gb-ledge" />
      <h3>{name}</h3>
      <p>
        {ceremony.day.en && <b>{pick(ceremony.day)}</b>}
        {ceremony.time.en && (
          <>
            <br />
            {pick(ceremony.time)}
          </>
        )}
        {ceremony.venue && (
          <>
            <br />
            {ceremony.venue}
          </>
        )}
      </p>
      {ceremony.note && <p className="gb-say">{ceremony.note}</p>}
      {ceremony.dress && (
        <p className="gb-wear">
          {ceremony.swatches.length > 0 && (
            <i aria-hidden="true">
              {ceremony.swatches.map((colour) => (
                <b key={colour} style={{ background: colour }} />
              ))}
            </i>
          )}
          <span>{ceremony.dress}</span>
        </p>
      )}
      {ceremony.mapsUrl && (
        <a
          href={ceremony.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t(`Directions to ${name}`, `${name} का रास्ता`)}
        >
          {t('Directions', 'रास्ता देखें')}
        </a>
      )}
    </article>
  );
}

interface PageProps {
  page: GulbahaarContent;
  invitation?: PublicInvitation;
  isDemo?: boolean;
  gotoId?: Goto;
  opened: boolean;
  onOpened: () => void;
}

function GulbahaarPage({ page, invitation, isDemo, gotoId, opened, onOpened }: PageProps) {
  const { lang } = useInviteLanguage();
  const hi = lang === 'hi';
  const t = (en: string, hiText: string) => (hi ? hiText : en);
  const pick = (value: Bilingual) => (hi ? value.hi : value.en);

  const rootRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const [playing, setPlaying] = useState(false);
  const [petalsOpen, setPetalsOpen] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [wish, setWish] = useState(-1);
  const [lit, setLit] = useState<boolean[]>(() => VOWS.map(() => false));
  /** The vow on show: -1 before the first lamp, 7 once all are lit. */
  const [vow, setVow] = useState(-1);
  const onOpenedRef = useRef(onOpened);
  onOpenedRef.current = onOpened;

  const revealed = petalsOpen[0] && petalsOpen[1] && petalsOpen[2];

  const handleTogglePetal = (idx: 0 | 1 | 2) => {
    setPetalsOpen((prev) => {
      const next: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean];
      next[idx] = true;
      const allOpen = next[0] && next[1] && next[2];
      engineRef.current?.bell(740 + idx * 140, 0.08);
      if (allOpen && !(prev[0] && prev[1] && prev[2])) {
        engineRef.current?.chime([990, 1320, 1560, 1980], 0.09, 0.12);
        engineRef.current?.rain(2.4);
      }
      return next;
    });
  };

  const handleOpenAllPetals = () => {
    setPetalsOpen([true, true, true]);
    engineRef.current?.chime([990, 1320, 1560, 1980], 0.09, 0.12);
    engineRef.current?.rain(2.4);
  };

  useEffect(() => {
    if (!rootRef.current) return undefined;
    const engine = mountGulbahaar(rootRef.current, {
      onOpen: () => onOpenedRef.current(),
      onWish: () => setWish((n) => (n + 1) % WISHES.length),
      onMusic: setPlaying,
    });
    engineRef.current = engine;
    const handleSkipIntro = () => engineRef.current?.skipIntro?.();
    window.addEventListener('aahvaaan:skip-intro', handleSkipIntro);
    return () => {
      window.removeEventListener('aahvaaan:skip-intro', handleSkipIntro);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (gotoId) engineRef.current?.goTo(gotoId.id);
  }, [gotoId]);

  const litCount = lit.filter(Boolean).length;
  const lightLamp = (index: number) => {
    const engine = engineRef.current;
    const next = lit.map((on, i) => on || i === index);
    const count = next.filter(Boolean).length;
    setLit(next);
    setVow(index);
    engine?.bell(LAMP_NOTES[count - 1], 0.09);
    if (count === VOWS.length && litCount < count) {
      setTimeout(() => {
        // The page may be gone by now.
        if (engineRef.current !== engine || !engine) return;
        setVow(VOWS.length);
        engine.rain(3);
        engine.chime([1175, 1319, 1568, 1760, 2349], 0.07, 0.13);
      }, 1700);
    }
  };

  const { bride, groom, ceremonies, date, venue } = page;
  const and = t('and', 'और');
  const longest = Math.max(width(pick(bride.name)), width(pick(groom.name)));
  const nameTag = (
    <div className="gb-tag" style={{ '--na': longest } as Vars}>
      <svg viewBox="0 0 100 20" fill="none" stroke="#c08a2e" strokeWidth="1.6" aria-hidden="true">
        <path d="M42 0C40 8 22 12 14 20M58 0C60 8 78 12 86 20" />
      </svg>
      <div>
        <b>
          <span>{pick(bride.name)}</span>
          <i>{and}</i>
          <span>{pick(groom.name)}</span>
        </b>
        <small>{t('are waiting for you', 'आपकी राह देख रहे हैं')}</small>
      </div>
    </div>
  );
  const total = width(pick(bride.name)) + width(pick(groom.name)) + 3;
  const countWord = COUNT_WORDS[ceremonies.length];

  return (
    <div
      ref={rootRef}
      lang={lang}
      className={`gb-root ${FONTS} ${opened ? 'gb-open' : 'gb-shut'}${isDemo ? ' gb-demo' : ''}`}
    >
      <div id="gb-dock">
        <button
          type="button"
          id="gb-snd"
          aria-pressed={playing}
          aria-label={playing ? t('Pause music', 'संगीत रोकें') : t('Play music', 'संगीत बजाएँ')}
          onClick={() => engineRef.current?.toggleMusic()}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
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
        <button
          type="button"
          id="gb-shw"
          aria-label={t('Shower rose petals', 'गुलाब बरसाइए')}
          onClick={() => {
            engineRef.current?.rain();
            engineRef.current?.bell(1320, 0.06);
          }}
        >
          <img src={`${ART}/rose1.webp`} alt="" />
        </button>
      </div>
      <div id="gb-mark" aria-hidden="true" />
      <canvas id="gb-rain" aria-hidden="true" />

      <button
        type="button"
        id="gb-cover"
        className="gb-fill"
        aria-label={t(
          `Open the doors to ${bride.name.en} and ${groom.name.en}’s wedding invitation`,
          `${bride.name.hi} और ${groom.name.hi} के विवाह का निमंत्रण खोलिए`,
        )}
      >
        {(['p', 'l'] as const).map((shape) => (
          <div className={`gb-stage gb-${shape}`} key={shape}>
            <div className="gb-door">
              <div className="gb-sun" />
              <img className="gb-leaf gb-a" data-src={`${ART}/d${shape}-l.webp`} alt="" />
              <img className="gb-leaf gb-z" data-src={`${ART}/d${shape}-r.webp`} alt="" />
            </div>
            <img data-src={`${ART}/d${shape}-wall.webp`} alt="" style={{ pointerEvents: 'none' }} />
            <div className="gb-door" style={{ perspective: 'none' }}>
              {nameTag}
            </div>
          </div>
        ))}
        <span className="gb-btn" id="gb-knock">
          {t('Tap to open the doors', 'द्वार खोलने के लिए छुएँ')}
        </span>
      </button>

      <div id="gb-main">
        <section id="gb-home" className="gb-fill" aria-label={t('Welcome', 'स्वागत')}>
          <div id="gb-pal">
            <div className="gb-in gb-fill">
              <div className="gb-stage">
                <picture>
                  <source media="(min-aspect-ratio:4/5)" srcSet={`${ART}/pal-l.webp`} />
                  <img
                    src={`${ART}/pal-p.webp`}
                    alt={t('A pink palace at the end of a long pool in a rose garden', 'गुलाब के बाग़ में गुलाबी महल')}
                  />
                </picture>
                <canvas id="gb-glint" />
              </div>
            </div>
          </div>
          <div id="gb-names" style={{ '--na': longest, '--nt': total } as Vars}>
            <h1>
              <span>{pick(bride.name)}</span> <span className="gb-and">{and}</span> <span>{pick(groom.name)}</span>
            </h1>
            <p>{t('are getting married', 'विवाह के बंधन में बँध रहे हैं')}</p>
          </div>
          <a
            id="gb-down"
            className="gb-btn"
            href="#gb-scroll"
            onClick={(e) => {
              e.preventDefault();
              engineRef.current?.goTo('gb-scroll');
            }}
          >
            {t('Come on in', 'भीतर आइए')}
          </a>
        </section>

        {date && (
          <section id="gb-date" className={revealed ? 'gb-in gb-won' : undefined}>
            <h2>{t('Unfold the wedding date', 'पंखुड़ियों से शुभ तिथि जानिए')}</h2>
            <p className="gb-date-sub">
              {t('Tap each rose petal to bloom our date, month, and year', 'तारीख़, महीना और वर्ष जानने के लिए गुलाब की पंखुड़ियों को छुएँ')}
            </p>
            <RosePetalReveal
              date={date}
              petalsOpen={petalsOpen}
              onTogglePetal={handleTogglePetal}
              onOpenAll={handleOpenAllPetals}
              revealed={revealed}
              hi={hi}
              t={t}
            />
            <div id="gb-full" aria-live="polite">
              {revealed && (
                <>
                  <p>{pick(longDate(date, true))}</p>
                  {page.moment !== null && <Countdown target={page.moment} t={t} />}
                  {page.calendar && (
                    <div className="gb-cal">
                      <a className="gb-btn" href={page.calendar.google} target="_blank" rel="noopener noreferrer">
                        {t('Add to calendar', 'कैलेंडर में जोड़ें')}
                      </a>
                      <a className="gb-ics" href={page.calendar.ics} download="wedding.ics">
                        {t('Apple or Outlook', 'ऐपल या आउटलुक')}
                      </a>
                    </div>
                  )}
                </>
              )}
            </div>
            <div id="gb-path" />
          </section>
        )}

        <section id="gb-scroll">
          <JharokhaFrame
            subtitle={t('Blessings & Lineage', 'पारिवारिक स्नेह')}
            title={t('A Jharokha Blessing', 'दो परिवार, एक निमंत्रण')}
            accentColor="#C08A2E"
            primaryColor="#6B0F3C"
            surfaceColor="#FFF8F2"
            textColor="#6B0F3C"
          >
            <div id="gb-cloth" className="!p-0 !bg-transparent !shadow-none">
              <img className="gb-gan" src={`${ART}/ganesha.webp`} alt={t('Shri Ganesha', 'श्री गणेश')} />
              <p lang="hi">{page.shloka}</p>
              {page.guestName && (
                <p className="gb-guest">{t(`Dear ${page.guestName}`, `प्रिय ${page.guestName}`)}</p>
              )}
              <p className="mt-2">{pick(page.invite)}</p>
              <img className="gb-orn" src={`${ART}/orn.webp`} alt="" />
              {[bride, groom].map((person: Person, i) => (
                <div key={i}>
                  {i === 1 && <p className="gb-and">{and}</p>}
                  <h3>{pick(person.fullName)}</h3>
                  <Relation
                    child={i ? t('Son of', 'सुपुत्र') : t('Daughter of', 'सुपुत्री')}
                    elders={person.parents}
                  />
                  <Relation
                    child={i ? t('Grandson of', 'सुपौत्र') : t('Granddaughter of', 'सुपौत्री')}
                    elders={person.grandparents}
                  />
                </div>
              ))}
            </div>
          </JharokhaFrame>
        </section>

        {ceremonies.length > 0 && (
          <section id="gb-cers">
            <span id="section-events" className="sr-only" />
            <h2>
              {ceremonies.length === 1
                ? t('The celebration lamp', 'हमारा उत्सव')
                : countWord
                  ? t(`${countWord.en} lantern-lit evenings`, `${countWord.hi} उत्सवों की शृंखला`)
                  : t('The lantern trail', 'उत्सवों की शृंखला')}
            </h2>
            <img className="gb-orn" src={`${ART}/orn.webp`} alt="" />
            <div className="px-4 sm:px-6 mt-6">
              <LanternTimeline
                ceremonies={ceremonies.map((c) => ({
                  key: c.key,
                  id: c.id,
                  name: pick(c.name),
                  date: pick(c.day),
                  time: pick(c.time),
                  venue: c.venue,
                  note: c.note,
                  dressCode: c.dress,
                  mapsUrl: c.mapsUrl,
                  swatches: c.swatches,
                }))}
                accentColor="#F3CF83"
                primaryColor="#6B0F3C"
                surfaceColor="#D11A66"
                cardColor="#FFF8F0"
                textColor="#6B0F3C"
                directionsLabel={t('Open in Maps', 'रास्ता देखें')}
                isHindi={hi}
              />
            </div>
          </section>
        )}

        <section id="gb-fount" className="gb-fill">
          <div className="gb-stage">
            <img
              loading="lazy"
              src={`${ART}/fount.webp`}
              alt={t('A marble fountain among pink roses', 'गुलाबों के बीच संगमरमर का फ़व्वारा')}
            />
            <canvas id="gb-jet" />
          </div>
          <div id="gb-wish">
            <h2>{t('Make a wish for us', 'एक दुआ माँगिए')}</h2>
            <p aria-live="polite">
              {wish < 0 ? t('Toss a coin into the fountain', 'फ़व्वारे में एक सिक्का उछालिए') : pick(WISHES[wish])}
            </p>
          </div>
          <button type="button" className="gb-btn" id="gb-toss">
            {t('Toss a coin', 'सिक्का उछालिए')}
          </button>
        </section>

        {page.photos.length > 0 && (
          <section id="gb-wall">
            <img loading="lazy" className="gb-vine gb-l" src={`${ART}/branch.webp`} alt="" />
            <img loading="lazy" className="gb-vine gb-r" src={`${ART}/branch.webp`} alt="" />
            <h2>{t('Frames from our story', 'यादों के झरोखे')}</h2>
            <div id="gb-line" />
            <div id="gb-pics" tabIndex={0} role="group" aria-label={t('Photos', 'तस्वीरें')}>
              {page.photos.map((photo, i) => (
                <figure className="gb-fr" key={`${i}-${photo.src}`}>
                  <svg
                    viewBox="0 0 100 60"
                    preserveAspectRatio="none"
                    fill="none"
                    stroke="#a97420"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path vectorEffect="non-scaling-stroke" d="M0 60L50 2L100 60" />
                  </svg>
                  <div>
                    <img
                      loading="lazy"
                      src={photo.src}
                      alt={
                        photo.caption ? pick(photo.caption) : t(`Photo ${i + 1} of the couple`, `तस्वीर ${i + 1}`)
                      }
                      draggable={false}
                    />
                  </div>
                  {photo.caption && <figcaption>{pick(photo.caption)}</figcaption>}
                </figure>
              ))}
            </div>
            {page.photos.length > 1 && (
              <div className={page.photos.length > 4 ? 'gb-nav gb-more' : 'gb-nav'}>
                <button type="button" id="gb-pv" aria-label={t('Previous photo', 'पिछली तस्वीर')}>
                  <Arrow back />
                </button>
                <button type="button" id="gb-nx" aria-label={t('Next photo', 'अगली तस्वीर')}>
                  <Arrow />
                </button>
              </div>
            )}
          </section>
        )}

        <section id="gb-lamps" style={{ '--n': litCount } as Vars}>
          <div id="gb-glow" />
          <h2>{t('Seven lamps, seven vows', 'सात दीये, सात वचन')}</h2>
          <p id="gb-vow" aria-live="polite">
            {vow < 0 ? (
              t('Touch each lamp to light it', 'हर दीये को छूकर जलाइए')
            ) : vow < VOWS.length ? (
              <>
                <b>{pick(VOWS[vow].name)}</b>
                {pick(VOWS[vow].line)}
              </>
            ) : (
              <>
                <b>{t('All seven are glowing', 'सातों दीये जल उठे')}</b>
                {t('Thank you for lighting our way', 'हमारी राह रोशन करने के लिए धन्यवाद')}
              </>
            )}
          </p>
          <div id="gb-ring">
            <img src={`${ART}/urli.webp`} alt="" />
            {VOWS.map((item, i) => {
              const angle = Math.PI * (1 - i / 6);
              return (
                <button
                  type="button"
                  key={item.name.en}
                  className={`gb-dy${i < 3 ? ' gb-f' : ''}${lit[i] ? ' gb-on' : ''}`}
                  aria-label={t(`Light the lamp of ${item.name.en.toLowerCase()}`, `${item.name.hi} का दीया जलाइए`)}
                  aria-pressed={lit[i]}
                  style={{
                    left: `${(50 + 41 * Math.cos(angle)).toFixed(2)}%`,
                    top: `${(45 + 46 * Math.sin(angle)).toFixed(2)}%`,
                  }}
                  onClick={() => lightLamp(i)}
                >
                  <img src={`${ART}/diya.webp`} alt="" />
                  <s />
                </button>
              );
            })}
          </div>
        </section>

        {venue && (
          <section id="gb-venue" className="gb-fill">
            <div className="gb-stage">
              <img
                loading="lazy"
                src={`${ART}/lake.webp`}
                alt={t('A white palace on a lake at sunset', 'सूर्यास्त के समय झील पर सफ़ेद महल')}
              />
              <canvas id="gb-lk" />
            </div>
            <div className="gb-txt">
              <h2>{t('Where we celebrate', 'यहाँ मिलते हैं')}</h2>
              <p>
                <b>{pick(venue.name)}</b>
                {venue.address && (
                  <>
                    <br />
                    {venue.address}
                  </>
                )}
              </p>
              {venue.mapsUrl && (
                <a className="gb-btn" href={venue.mapsUrl} target="_blank" rel="noopener noreferrer">
                  {t('Open in maps', 'नक्शे में देखें')}
                </a>
              )}
            </div>
          </section>
        )}
        {page.trip.length > 0 && (
          <section id="gb-trip">
            <div style={{ '--cols': page.trip.length } as Vars}>
              {page.trip.map((part) => (
                <article key={part.title.en}>
                  <h3>{pick(part.title)}</h3>
                  <p>{pick(part.text)}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        <section id="gb-seat" className="gb-fill">
          <div className="gb-stage">
            <picture>
              <source media="(min-aspect-ratio:4/5)" srcSet={`${ART}/ter-l.webp`} />
              <img
                loading="lazy"
                src={`${ART}/ter-p.webp`}
                alt={t('A flower covered terrace above a lake', 'झील के ऊपर फूलों से सजी छत')}
              />
            </picture>
          </div>
          <button type="button" id="gb-jh" style={{ '--nh': page.hashtag.length } as Vars}>
            <img src={`${ART}/swing.webp`} alt="" draggable={false} />
            <span>
              {t('We saved you a seat', 'आपके लिए एक जगह रखी है')}
              <small>{page.hashtag}</small>
            </span>
          </button>
          <p className="gb-hint">{t('Give the swing a gentle push', 'झूले को हल्के से झुलाइए')}</p>
        </section>

        <section id="gb-rsvp">
          <h2>{t('Will you be there?', 'आप आ रहे हैं न?')}</h2>
          <p className="gb-top">
            {page.rsvpDeadline
              ? t(
                  `Please reply by ${page.rsvpDeadline.en}, so that we can have everything ready for you.`,
                  `कृपया ${page.rsvpDeadline.hi} तक बता दें, ताकि हम आपके स्वागत की पूरी तैयारी कर सकें।`,
                )
              : t(
                  'Please let us know, so that we can have everything ready for you.',
                  'कृपया बता दें, ताकि हम आपके स्वागत की पूरी तैयारी कर सकें।',
                )}
          </p>
          <div id="gb-card">
            <GulbahaarRsvpForm
              t={t}
              pick={pick}
              ceremonies={ceremonies}
              invitation={invitation}
              guestName={page.guestName}
              onSent={() => {
                const engine = engineRef.current;
                rootRef.current
                  ?.querySelector('#gb-rsvp')
                  ?.scrollIntoView({ behavior: engine?.calm ? 'auto' : 'smooth' });
                engine?.chime([1180, 1560], 0.09, 0.16);
                engine?.rain();
              }}
            />
          </div>
          <div className="gb-foot">
            {page.personalNote && <p className="gb-letter">{page.personalNote}</p>}
            <p>{pick(page.signOff)}</p>
            {page.phone && (
              <p className="gb-call">
                <a href={`tel:${page.phone.replace(/[^\d+]/g, '')}`}>
                  {t(`Call us on ${page.phone}`, `फ़ोन: ${page.phone}`)}
                </a>
              </p>
            )}
            <picture>
              <source media="(min-aspect-ratio:4/5)" srcSet={`${ART}/pal-l.webp`} />
              <img loading="lazy" id="gb-bed" src={`${ART}/pal-p.webp`} alt="" />
            </picture>
          </div>
        </section>
      </div>
      <audio src={page.music} loop preload="none" />
    </div>
  );
}

/** Gulbahaar: carved doors open onto a palace rose garden. */
export default function GulbahaarInvitation({
  content,
  guestName = '',
  invitation,
  isPreview = false,
  isDemo = false,
}: GulbahaarInvitationProps) {
  const page = useMemo(() => buildGulbahaarContent(content, isPreview, guestName), [content, isPreview, guestName]);
  const [opened, setOpened] = useState(false);
  // The movement code measures these parts when it starts, so it starts again when they change.
  const shape = [
    page.date ? `${page.date.year}-${page.date.month}-${page.date.day}` : '',
    page.photos.length,
    page.ceremonies.length,
    Boolean(page.venue),
    page.music,
  ].join('|');
  const show = (gotoId: Goto) => (
    <GulbahaarPage
      key={shape}
      page={page}
      invitation={invitation}
      isDemo={isDemo}
      gotoId={gotoId}
      opened={opened}
      onOpened={() => setOpened(true)}
    />
  );
  return isPreview ? <PreviewFrame>{show}</PreviewFrame> : show(null);
}

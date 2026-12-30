'use client';

import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/600.css';
import { useInviteLanguage } from '@/src/components/invitation/shared/InviteLanguageContext';
import type { PublicInvitation } from '@/lib/invitations/public';
import { ART, buildLifafaContent } from './content';
import type { Bilingual, Celebration, LifafaContent, Partner } from './content';
import { mountLifafa } from './engine';
import LifafaBlessings from './LifafaBlessings';
import LifafaRsvpForm from './LifafaRsvpForm';
import PreviewFrame from './PreviewFrame';
import type { Goto } from './PreviewFrame';
import { saveReply } from './reply';
import type { Blessing, Reply } from './reply';
import './lifafa.css';

type Engine = ReturnType<typeof mountLifafa>;
type Say = (en: string, hi: string) => string;
type Pick = (value: Bilingual) => string;

export interface LifafaInvitationProps {
  content?: Record<string, any>;
  guestName?: string;
  /** The record that replies belong to. Left out in the demo and in previews. */
  invitation?: PublicInvitation;
  isPreview?: boolean;
  /** Leaves room for the button that the demo page keeps at the bottom of the screen. */
  isDemo?: boolean;
}

const COUNT_WORDS: Bilingual[] = [
  { en: '', hi: '' },
  { en: '', hi: '' },
  { en: 'both', hi: 'दोनों' },
  { en: 'all three', hi: 'तीनों' },
  { en: 'all four', hi: 'चारों' },
  { en: 'all five', hi: 'पाँचों' },
  { en: 'all six', hi: 'छहों' },
  { en: 'all seven', hi: 'सातों' },
  { en: 'all eight', hi: 'आठों' },
];

const Rule = () => <div className="lf-rule" data-r="" />;
/** The engine draws the paper edge, from a seed, so every page has the same one. */
const Torn = ({ side, seed }: { side: 't' | 'b'; seed: number }) => (
  <svg
    className={`lf-torn lf-${side}`}
    data-seed={seed}
    viewBox="0 0 1000 46"
    preserveAspectRatio="none"
    aria-hidden="true"
  />
);

/** The envelope that a reply goes into. The form draws it three times: back, front and lid. */
function EnvelopeShapes() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="lf-g1" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#7A1024" />
          <stop offset="1" stopColor="#4A0716" />
        </linearGradient>
        <linearGradient id="lf-g2" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#74102A" />
          <stop offset="1" stopColor="#560919" />
        </linearGradient>
        <linearGradient id="lf-g3" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#5A0A1B" />
          <stop offset="1" stopColor="#7E1330" />
        </linearGradient>
        <filter id="lf-pg" x="0" y="0" width="1" height="1">
          <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="4" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .5 0 0 0 -.14" />
          <feComposite in2="SourceGraphic" operator="in" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode />
          </feMerge>
        </filter>
        <g id="lf-eb">
          <path d="M14 30 24 16H336L346 30V264H14Z" fill="#3D0511" />
        </g>
        <g id="lf-ef" filter="url(#lf-pg)">
          <path d="M10 262 140 140H220L350 262Z" fill="#4A0716" />
          <path d="M10 30Q10 24 16 28L140 146 14 262Q10 266 10 258Z" fill="url(#lf-g1)" />
          <path d="M350 30Q350 24 344 28L220 146 346 262Q350 266 350 258Z" fill="#650B1E" />
          <path d="M12 262 150 150Q180 132 210 150L348 262Q350 268 342 268H18Q10 268 12 262Z" fill="url(#lf-g2)" />
          <path d="M14 261 150 151Q180 133 210 151L346 261" fill="none" stroke="#C04A62" strokeOpacity=".55" />
          <path d="M11 28 140 146M349 28 220 146" stroke="#C04A62" strokeOpacity=".35" fill="none" />
        </g>
        <g id="lf-el" filter="url(#lf-pg)">
          <path d="M12 28H348Q352 30 346 36L196 160Q180 172 164 160L14 36Q8 30 12 28Z" fill="url(#lf-g3)" />
          <path d="M14 36 164 160Q180 172 196 160L346 36" fill="none" stroke="#D0637A" strokeOpacity=".5" />
        </g>
      </defs>
    </svg>
  );
}

function Countdown({ target, t, pheras }: { target: number; t: Say; pheras: boolean }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.floor((target - Date.now()) / 1000));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [target]);
  const s = Math.max(0, left ?? 0);
  const parts: Array<[number, string]> = [
    [Math.floor(s / 86400), t('Days', 'दिन')],
    [Math.floor(s / 3600) % 24, t('Hours', 'घंटे')],
    [Math.floor(s / 60) % 60, t('Minutes', 'मिनट')],
    [s % 60, t('Seconds', 'सेकंड')],
  ];
  return (
    <section id="lf-count" hidden={left !== null && left <= 0}>
      <p className="lf-it" data-r="">
        {t('Only this long until', 'बस इतनी देर और')}
      </p>
      <h2 data-r="">{pheras ? t('The pheras', 'हमारे फेरे') : t('The wedding', 'हमारा विवाह')}</h2>
      <Rule />
      <div id="lf-cd" data-r="" role="timer" aria-label={t('Countdown to the wedding', 'विवाह में बचा समय')}>
        {parts.map(([value, label]) => (
          <div key={label}>
            <b>{value}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>
      {pheras && (
        <p className="lf-it" data-r="">
          {t('Seven rounds of the fire, and we are married', 'अग्नि के सात फेरे, और हम एक')}
        </p>
      )}
    </section>
  );
}

function FamilyArch({ person, side, t, pick }: { person: Partner; side: 'bride' | 'groom'; t: Say; pick: Pick }) {
  const parents = pick(person.parents);
  const bride = side === 'bride';
  return (
    <div className="lf-arch" data-r="">
      <svg viewBox="0 0 270 340" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength="1" d="M5 335V135a130 130 0 0 1 260 0V335Z" />
        <path pathLength="1" d="M13 327V135a122 122 0 0 1 244 0V327Z" />
      </svg>
      <u>{person.initial}</u>
      <p className="lf-caps lf-sm">{bride ? t('The bride', 'वधू') : t('The groom', 'वर')}</p>
      <h3>{pick(person.fullName)}</h3>
      {parents && (
        <>
          <div className="lf-rule" />
          <p className="lf-it">{bride ? t('beloved daughter of', 'की सुपुत्री') : t('beloved son of', 'के सुपुत्र')}</p>
          <p className="lf-who">{parents}</p>
        </>
      )}
    </div>
  );
}

function Portrait({ person, side, t, pick }: { person: Partner; side: 'bride' | 'groom'; t: Say; pick: Pick }) {
  return (
    <div className="lf-who2" data-r="">
      <div className="lf-pic">
        <img src={person.photo} alt={pick(person.name)} loading="lazy" />
      </div>
      <div className="lf-box">
        <p className="lf-caps lf-sm">{side === 'bride' ? t('The bride', 'वधू') : t('The groom', 'वर')}</p>
        <h3>{pick(person.name)}</h3>
        {person.about && <p className="lf-about">{pick(person.about)}</p>}
      </div>
    </div>
  );
}

function CelebrationCard({ item, t, pick }: { item: Celebration; t: Say; pick: Pick }) {
  const name = pick(item.name);
  return (
    <article className="lf-ev" aria-label={name}>
      <div className="lf-im">
        <img src={`${ART}/c-${item.art}.webp`} alt="" draggable={false} />
      </div>
      <div className="lf-tx">
        <h3>{name}</h3>
        <p className="lf-when">
          {pick(item.day)}
          {item.day.en && item.time.en && <br />}
          {pick(item.time)}
        </p>
        {item.venue.en && <p className="lf-v">{pick(item.venue)}</p>}
        {item.note && <p className="lf-note">{item.note}</p>}
        <p className="lf-links">
          {item.calendar && (
            <a
              className="lf-pill"
              target="_blank"
              rel="noopener noreferrer"
              draggable={false}
              href={item.calendar}
              aria-label={t(`Add ${name} to calendar`, `${name} कैलेंडर में जोड़ें`)}
            >
              {t('Calendar', 'कैलेंडर')}
            </a>
          )}
          {item.mapsUrl && (
            <a
              className="lf-pill"
              target="_blank"
              rel="noopener noreferrer"
              draggable={false}
              href={item.mapsUrl}
              aria-label={t(`Directions to ${name}`, `${name} का रास्ता`)}
            >
              {t('Map', 'रास्ता')}
            </a>
          )}
        </p>
      </div>
    </article>
  );
}

interface PageProps {
  page: LifafaContent;
  invitation?: PublicInvitation;
  isDemo?: boolean;
  gotoId?: Goto;
  opened: boolean;
  onOpened: () => void;
}

function LifafaPage({ page, invitation, isDemo, gotoId, opened, onOpened }: PageProps) {
  const { lang } = useInviteLanguage();
  const hi = lang === 'hi';
  const t: Say = (en, hiText) => (hi ? hiText : en);
  const pick: Pick = (value) => (hi ? value.hi : value.en);

  const rootRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const [playing, setPlaying] = useState(false);
  const [outfit, setOutfit] = useState(0);
  const [blessing, setBlessing] = useState<Blessing | null>(null);
  const [reply, setReply] = useState<Reply | null>(null);
  const [sealed, setSealed] = useState<Reply | null>(null);
  // The page may already be open when it is drawn again in the editor.
  const startsOpen = useRef(opened).current;
  const onOpenedRef = useRef(onOpened);
  onOpenedRef.current = onOpened;

  const live = Boolean(invitation && !invitation.is_sample);
  const named = invitation?.guest?.display_name || page.guestName;

  useEffect(() => {
    if (!rootRef.current) return undefined;
    const engine = mountLifafa(rootRef.current, {
      opened: startsOpen,
      onOpen: () => onOpenedRef.current(),
      onOutfit: setOutfit,
      onMusic: setPlaying,
    });
    engineRef.current = engine;
    const skipIntro = () => engine.skipIntro();
    window.addEventListener('aahvaaan:skip-intro', skipIntro);
    return () => {
      window.removeEventListener('aahvaaan:skip-intro', skipIntro);
      engine.destroy();
      engineRef.current = null;
    };
  }, [startsOpen]);

  // New words take new room.
  useEffect(() => engineRef.current?.refresh(), [lang, page]);

  useEffect(() => {
    if (gotoId) engineRef.current?.goTo(gotoId.id);
  }, [gotoId]);

  const failed = (message: string) =>
    message || t('Your reply was not saved. Please try again.', 'जवाब सहेजा नहीं गया। फिर कोशिश कीजिए।');

  async function sendReply(next: Reply, website: string): Promise<string> {
    if (live && invitation) {
      const result = await saveReply(invitation, next, blessing, website);
      if (!result.ok) return failed(result.error);
    }
    setReply(next);
    engineRef.current?.sendLetter(() => setSealed(next));
    return '';
  }

  async function bless(next: Blessing): Promise<string> {
    // Before the reply goes, the blessing waits for it. Afterwards the reply on a personal link is saved again with it.
    if (live && invitation && reply) {
      const result = await saveReply(invitation, reply, next);
      if (!result.ok) return failed(result.error);
    }
    setBlessing(next);
    engineRef.current?.burst(rootRef.current?.querySelector('#lf-wall'));
    return '';
  }

  const { bride, groom, celebrations, venue } = page;
  const monogram = (
    <span className="lf-mono" aria-hidden="true">
      <s>{bride.initial}</s>
      <s>{groom.initial}</s>
    </span>
  );
  const bigMonogram = (
    <div className="lf-mono lf-big lf-foil" data-r="" aria-hidden="true">
      <s>{bride.initial}</s>
      <s>{groom.initial}</s>
    </div>
  );
  const elders = [pick(bride.grandparents), pick(groom.grandparents)].filter(Boolean);
  const hasFamilies = elders.length > 0 || Boolean(bride.parents.en || groom.parents.en);
  const dressed = celebrations.filter((item) => item.outfit);
  const look = dressed[Math.min(outfit, dressed.length - 1)];
  const all = COUNT_WORDS[celebrations.length];
  const place = venue && [pick(venue.name), pick(venue.address)].filter(Boolean).join(', ');
  const longPlace = (place?.length || 0) > 44;

  return (
    <div ref={rootRef} lang={lang} className={`lf-root${startsOpen ? '' : ' lf-shut'}${isDemo ? ' lf-demo' : ''}`}>
      {!opened && (
        <div id="lf-env">
          <div id="lf-body" />
          <div id="lf-flap" />
          <i className="lf-band lf-l" />
          <i className="lf-band lf-r" />
          <button
            type="button"
            id="lf-seal"
            aria-label={t(
              `Open the invitation to ${bride.name.en} and ${groom.name.en}’s wedding`,
              `${bride.name.hi} और ${groom.name.hi} के विवाह का निमंत्रण खोलिए`,
            )}
          >
            {monogram}
          </button>
          <p id="lf-tap" aria-hidden="true">
            <svg viewBox="0 0 24 12" width="26" height="13" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M2 11 12 2l10 9" />
            </svg>
            <span>{t('Tap to open', 'खोलने के लिए छुएँ')}</span>
          </p>
        </div>
      )}
      <canvas id="lf-petals" aria-hidden="true" />
      <audio src={page.music} loop preload="none" />
      <button
        type="button"
        id="lf-snd"
        aria-pressed={playing}
        aria-label={playing ? t('Pause our song', 'गीत रोकें') : t('Play our song', 'गीत चलाएँ')}
        onClick={() => engineRef.current?.toggleMusic()}
      >
        <i className={playing ? 'lf-pause' : 'lf-play'} />
        <span>{playing ? t('Pause our song', 'गीत रोकें') : t('Play our song', 'गीत चलाएँ')}</span>
      </button>

      <div id="lf-main">
        <section id="lf-hero">
          <div className="lf-head">
            <p className="lf-shri">{page.shloka}</p>
            <p className="lf-caps">{t('The wedding of', 'शुभ विवाह')}</p>
            <h1>
              <span>
                <b>{pick(bride.name)}</b>
              </span>{' '}
              <i>{t('weds', 'संग')}</i>{' '}
              <span>
                <b>{pick(groom.name)}</b>
              </span>
            </h1>
            <p className="lf-caps lf-sm">{t('Scroll down', 'नीचे देखिए')}</p>
          </div>
          <div id="lf-scene">
            <div id="lf-stage">
              <img src={`${ART}/mandap.webp`} alt="" width={2200} height={1269} />
              <canvas id="lf-fire" />
            </div>
          </div>
        </section>

        <section id="lf-welcome" className="lf-dark">
          <Torn side="t" seed={11} />
          {bigMonogram}
          {named && (
            <p className="lf-it lf-dear" data-r="">
              {t(`Dear ${named},`, `प्रिय ${named},`)}
            </p>
          )}
          <p className="lf-caps" data-r="">
            {t('Together with our families', 'हम दोनों परिवार मिलकर')}
          </p>
          {page.note ? (
            <p className={`lf-lead${pick(page.note).length > 90 ? ' lf-long' : ''}`} data-r="">
              {pick(page.note)}
            </p>
          ) : (
            <p className="lf-lead" data-r="">
              {t('we invite you to celebrate', 'आपको अपने विवाह में')}
              <br />
              {t('our wedding', 'सादर आमंत्रित करते हैं')}
            </p>
          )}
          <p className="lf-it" data-r="">
            {pick(page.dateLine)}
            {page.dateLine.en && place && <br />}
            {place}
          </p>
          <Torn side="b" seed={29} />
        </section>

        {page.days.length > 0 && (
          <section id="lf-cal">
            <h2 data-r="">{t('Save the date', 'तारीख़ याद रखिए')}</h2>
            <div id="lf-card" data-r="">
              <div className="lf-inside">
                <img src={`${ART}/toran.webp`} alt="" draggable={false} />
                <div className="lf-two">
                  {page.days.map((d) => (
                    <p key={d.day}>
                      <b className="lf-foil">{d.day}</b>
                      <span>{pick(d.weekday)}</span>
                    </p>
                  ))}
                </div>
                <p className="lf-mo">{pick(page.month)}</p>
                <div className="lf-rule" />
                {venue && <p className={`lf-it${longPlace ? ' lf-long' : ''}`}>{longPlace ? pick(venue.name) : place}</p>}
              </div>
              <i className="lf-door lf-l" />
              <i className="lf-door lf-r" />
              <button type="button" id="lf-bow" aria-label={t('Untie the ribbon', 'रिबन खोलिए')}>
                <img src={`${ART}/bow.webp`} alt="" draggable={false} />
              </button>
            </div>
            <p className="lf-it" id="lf-hint">
              {t('Touch the ribbon to open the card', 'रिबन छूकर कार्ड खोलिए')}
            </p>
            {page.calendar && (
              <p className="lf-links" data-r="">
                <a className="lf-pill" href={page.calendar.google} target="_blank" rel="noopener noreferrer">
                  {t('Google Calendar', 'गूगल कैलेंडर')}
                </a>
                <a className="lf-pill" href={page.calendar.ics} download="wedding.ics">
                  {t('Phone calendar', 'फ़ोन कैलेंडर')}
                </a>
              </p>
            )}
          </section>
        )}

        {page.moment && <Countdown target={page.moment} t={t} pheras={page.hasPheras} />}

        {hasFamilies && (
          <section id="lf-fams" className="lf-dark">
            <Torn side="t" seed={43} />
            {elders.length > 0 && (
              <>
                <p className="lf-it" data-r="">
                  {t('with the blessings of', 'इनके आशीर्वाद से')}
                </p>
                {elders.map((line) => (
                  <p className="lf-who" data-r="" key={line}>
                    {line}
                  </p>
                ))}
              </>
            )}
            <p className="lf-it" data-r="">
              {t('you are warmly invited to the wedding of', 'विवाह में आप सादर आमंत्रित हैं')}
            </p>
            <Rule />
            <div className="lf-arches">
              <FamilyArch person={bride} side="bride" t={t} pick={pick} />
              <p className="lf-amp" data-r="">
                &amp;
              </p>
              <FamilyArch person={groom} side="groom" t={t} pick={pick} />
            </div>
            <Rule />
            <Torn side="b" seed={57} />
          </section>
        )}

        {(bride.photo || page.photos.length > 0) && (
          <section id="lf-meet">
            <p className="lf-it" data-r="">
              {t('A little about', 'थोड़ा हमारे बारे में')}
            </p>
            <h2 data-r="">{t('The two of us', 'हम दोनों')}</h2>
            <Rule />
            {bride.photo && (
              <div className="lf-pair">
                <Portrait person={bride} side="bride" t={t} pick={pick} />
                <p className="lf-amp" data-r="">
                  &amp;
                </p>
                <Portrait person={groom} side="groom" t={t} pick={pick} />
              </div>
            )}
            {page.photos.length > 0 && (
              <div
                className={`lf-photos${page.photos.length < 3 ? ' lf-few' : ''}`}
                data-r=""
                role="group"
                tabIndex={0}
                aria-label={t('Our photographs', 'हमारी तस्वीरें')}
              >
                {page.photos.map((src, i) => (
                  <img
                    key={src}
                    src={src}
                    loading="lazy"
                    alt={t(`Photograph ${i + 1} of the couple`, `जोड़े की तस्वीर ${i + 1}`)}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {celebrations.length > 0 && (
          <section id="section-events">
            <canvas id="lf-toran" aria-hidden="true" />
            <p className="lf-it" data-r="">
              {all?.en ? t(`Come to ${all.en}`, `${all.hi} में आइए`) : t('Come and be with us', 'ज़रूर आइए')}
            </p>
            <h2 data-r="">{celebrations.length > 1 ? t('Celebrations', 'समारोह') : t('The celebration', 'समारोह')}</h2>
            <Rule />
            {celebrations.length > 1 && (
              <div
                id="lf-days"
                className={celebrations.length > 5 ? 'lf-many' : undefined}
                style={{ gridTemplateColumns: `repeat(${celebrations.length},1fr)` }}
                role="group"
                aria-label={t('Celebrations', 'समारोह')}
              >
                {celebrations.map((item) => (
                  <button type="button" key={item.key}>
                    <span>{pick(item.name)}</span>
                  </button>
                ))}
              </div>
            )}
            <div id="lf-list" className={celebrations.length > 1 ? 'lf-stack' : undefined}>
              {celebrations.map((item) => (
                <CelebrationCard key={item.key} item={item} t={t} pick={pick} />
              ))}
            </div>
            {celebrations.length > 1 && (
              <div id="lf-turn">
                <button type="button" aria-label={t('Previous celebration', 'पिछला समारोह')}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M15 4 7 12l8 8" />
                  </svg>
                </button>
                <p className="lf-caps lf-sm">{t('Swipe the cards', 'कार्ड सरकाएँ')}</p>
                <button type="button" aria-label={t('Next celebration', 'अगला समारोह')}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m9 4 8 8-8 8" />
                  </svg>
                </button>
              </div>
            )}
          </section>
        )}

        {look && (
          <section id="lf-dress" className="lf-dark">
            <Torn side="t" seed={71} />
            <p className="lf-caps" data-r="">
              {t('What to wear', 'क्या पहनें')}
            </p>
            <h2 className="lf-ser" data-r="">
              {t('Colours for each day', 'हर दिन के रंग')}
            </h2>
            <Rule />
            <div aria-live="polite">
              <p className="lf-caps" id="lf-dn">
                {pick(look.name)}
              </p>
            </div>
            <div id="lf-deck" tabIndex={0} role="group" aria-label={t('Dress code', 'पहनावा')}>
              {dressed.map((item) => (
                <figure key={item.key}>
                  <u />
                  <img src={`${ART}/d-${item.outfit}.webp`} alt="" draggable={false} />
                </figure>
              ))}
            </div>
            <p className="lf-it lf-big2">{pick(look.dress)}</p>
            {look.swatches.length > 0 && (
              <div id="lf-sw" aria-hidden="true">
                {look.swatches.map((colour) => (
                  <i key={colour} style={{ background: colour }} />
                ))}
              </div>
            )}
            {dressed.length > 1 && (
              <>
                <div id="lf-dots">
                  {dressed.map((item) => (
                    <button
                      type="button"
                      key={item.key}
                      className={item === look ? 'lf-now' : undefined}
                      aria-label={pick(item.name)}
                      aria-current={item === look}
                      onClick={() => engineRef.current?.showOutfit(dressed.indexOf(item))}
                    />
                  ))}
                </div>
                <p className="lf-caps lf-sm lf-dim">{t('Swipe for the next look', 'अगला पहनावा देखने के लिए सरकाइए')}</p>
              </>
            )}
            <Torn side="b" seed={83} />
          </section>
        )}

        {venue && (
          <section id="section-venue">
            {celebrations.length > 1 && (
              <p className="lf-it" data-r="">
                {t('We will be waiting for you at', 'हम आपकी राह देखेंगे')}
              </p>
            )}
            <h2 data-r="">{t('The venue', 'विवाह स्थल')}</h2>
            <Rule />
            {venue.photo ? (
              <div id="lf-place" data-r="">
                <img src={venue.photo} loading="lazy" alt={pick(venue.name)} />
              </div>
            ) : (
              <div id="lf-lake" data-r="">
                <img
                  src={`${ART}/lake.webp`}
                  width={1080}
                  height={1385}
                  loading="lazy"
                  alt={t('A painting of a white palace on a lake at dusk', 'झील किनारे सफ़ेद महल का चित्र')}
                />
                <canvas aria-hidden="true" />
              </div>
            )}
            <h3 data-r="">{pick(venue.name)}</h3>
            {venue.address.en && (
              <p className="lf-it" data-r="">
                {pick(venue.address)}
              </p>
            )}
            {venue.mapsUrl && (
              <a className="lf-pill" data-r="" target="_blank" rel="noopener noreferrer" href={venue.mapsUrl}>
                {t('Get directions', 'रास्ता देखिए')}
              </a>
            )}
            {page.trip.length > 0 && (
              <dl className="lf-trip" data-r="">
                {page.trip.map((part) => (
                  <Fragment key={part.title.en}>
                    <dt className="lf-caps lf-sm">{pick(part.title)}</dt>
                    <dd>{pick(part.text)}</dd>
                  </Fragment>
                ))}
              </dl>
            )}
          </section>
        )}

        <section id="lf-bless" className="lf-dark">
          <div id="lf-bless-bg" />
          <Torn side="t" seed={97} />
          <h2 className="lf-ser" data-r="">
            {t('Write us a blessing', 'दो शब्द आशीर्वाद के')}
          </h2>
          <p data-r="">{t('It travels to the two of us with your reply.', 'यह आपके जवाब के साथ हम दोनों तक पहुँचेगा।')}</p>
          <LifafaBlessings
            t={t}
            guestName={named}
            blessing={blessing}
            sent={Boolean(reply)}
            closed={live && Boolean(reply) && !invitation?.guest}
            onBless={bless}
          />
          <Torn side="b" seed={109} />
        </section>

        <section id="section-rsvp">
          <LifafaRsvpForm
            t={t}
            pick={pick}
            monogram={monogram}
            celebrations={celebrations}
            invitation={invitation}
            live={live}
            guestName={named}
            blessingName={blessing?.name || ''}
            deadline={page.rsvpDeadline}
            sealed={sealed}
            onReply={sendReply}
            onChangeReply={() => {
              setSealed(null);
              setReply(null);
              engineRef.current?.reopenLetter();
            }}
          />
          {page.phone && (
            <div data-r="">
              <p className="lf-caps lf-sm">{t('Questions? Call us', 'कोई सवाल हो तो फ़ोन कीजिए')}</p>
              <div className="lf-rule" />
              <a className="lf-who" href={`tel:${page.phone.replace(/[^\d+]/g, '')}`}>
                {page.phone}
              </a>
            </div>
          )}
        </section>

        <section id="lf-end" className="lf-dark">
          <Torn side="t" seed={113} />
          {bigMonogram}
          <Rule />
          {page.personalNote && (
            <p className="lf-it lf-letter-note" data-r="">
              {page.personalNote}
            </p>
          )}
          <p className="lf-it" data-r="">
            {t('With love,', 'सस्नेह')}
          </p>
          <h3 className="lf-fin" data-r="">
            {pick(bride.name)} <i>{t('&', 'और')}</i> {pick(groom.name)}
          </h3>
          {page.dateLine.en && (
            <p className="lf-caps" data-r="">
              {pick(page.dateLine)}
            </p>
          )}
          {place && <p data-r="">{place}</p>}
          {page.hashtag && (
            <p className="lf-it" data-r="">
              {page.hashtag}
            </p>
          )}
          <p className="lf-it lf-dim" data-r="">
            {t('The rest, when we see you there.', 'बाक़ी बातें शादी में।')}
          </p>
        </section>
      </div>
      <EnvelopeShapes />
    </div>
  );
}

/** Lifafa: a wine envelope with a gold ribbon and a wax seal opens onto the invitation. */
export default function LifafaInvitation({
  content,
  guestName = '',
  invitation,
  isPreview = false,
  isDemo = false,
}: LifafaInvitationProps) {
  const page = useMemo(() => buildLifafaContent(content, isPreview, guestName), [content, isPreview, guestName]);
  const [opened, setOpened] = useState(false);
  // The movement code measures these parts when it starts, so it starts again when they change.
  const shape = [
    page.days.length,
    page.celebrations.map((item) => item.key + item.outfit).join(),
    Boolean(page.venue),
    page.venue?.photo,
    page.photos.length,
    Boolean(page.bride.photo),
    Boolean(page.bride.parents.en || page.groom.parents.en || page.bride.grandparents.en || page.groom.grandparents.en),
    Boolean(page.moment),
    page.trip.length,
    page.phone && 1,
    page.hashtag && 1,
    page.personalNote && 1,
    page.dateLine.en && 1,
    page.music,
  ].join('|');
  const show = (gotoId: Goto) => (
    <LifafaPage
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

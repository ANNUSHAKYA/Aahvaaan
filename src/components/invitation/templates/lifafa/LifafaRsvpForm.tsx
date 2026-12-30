'use client';

import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { PublicInvitation } from '@/lib/invitations/public';
import type { Bilingual, Celebration } from './content';
import { NOTE_MAX } from './reply';
import type { Reply, Side } from './reply';

/** Used when the host has not added any events, so that a guest can still answer. */
const WEDDING_ONLY = [{ key: 'wedding', id: 'Wedding', name: { en: 'Wedding', hi: 'विवाह' } }];

interface LifafaRsvpFormProps {
  t: (en: string, hi: string) => string;
  pick: (value: Bilingual) => string;
  monogram: JSX.Element;
  celebrations: Celebration[];
  invitation?: PublicInvitation;
  /** False in the demo and in previews, where nothing is sent. */
  live: boolean;
  guestName: string;
  /** The name under the blessing, so that a guest does not type it twice. */
  blessingName: string;
  deadline: Bilingual | null;
  /** True once the letter is sealed in its envelope. */
  sealed: Reply | null;
  /** Gives back an error message, or nothing when all is well. */
  onReply: (reply: Reply, website: string) => Promise<string>;
  onChangeReply: () => void;
}

export default function LifafaRsvpForm({
  t,
  pick,
  monogram,
  celebrations,
  invitation,
  live,
  guestName,
  blessingName,
  deadline,
  sealed,
  onReply,
  onChangeReply,
}: LifafaRsvpFormProps) {
  const guest = invitation?.guest;
  const maxParty = guest?.max_party_size || 10;
  const events: Array<Pick<Celebration, 'key' | 'id' | 'name'>> = celebrations.length ? celebrations : WEDDING_ONLY;

  const [name, setName] = useState(guest?.display_name || guestName);
  const [side, setSide] = useState<Side | null>(null);
  const [attending, setAttending] = useState(true);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [party, setParty] = useState(1);
  const [note, setNote] = useState('');
  const [website, setWebsite] = useState(''); // spam trap
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);
  const thanksRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sealed) thanksRef.current?.focus({ preventScroll: true });
  }, [sealed]);

  useEffect(() => {
    if (blessingName) setName((typed) => typed || blessingName);
  }, [blessingName]);

  const chosen = events.filter((event) => !skipped.includes(event.key));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || sealed) return;
    if (!name.trim()) {
      setError(t('Please write your name.', 'कृपया अपना नाम लिखें।'));
      nameRef.current?.focus();
      return;
    }
    if (attending && !chosen.length) {
      setError(t('Please pick at least one celebration.', 'कम से कम एक समारोह चुनें।'));
      return;
    }
    setBusy(true);
    setError('');
    setError(
      await onReply(
        { name: name.trim(), side, attending, party, events: chosen.map((event) => event.id), note },
        website,
      ),
    );
    setBusy(false);
  }

  const choice = (type: 'radio' | 'checkbox', group: string, label: string, checked: boolean, onChange: () => void) => (
    <label key={label}>
      <input type={type} name={`lf-${group}`} checked={checked} onChange={onChange} />
      {label}
    </label>
  );

  const names =
    sealed &&
    events
      .filter((event) => sealed.events.includes(event.id))
      .map((event) => pick(event.name))
      .join(', ');
  return (
    <>
      <div id="lf-post" data-r="">
        <svg className="lf-back" viewBox="0 0 360 270" aria-hidden="true">
          <use href="#lf-eb" />
        </svg>
        <form id="lf-letter" onSubmit={submit} noValidate>
          <div className="lf-stamp">{monogram}</div>
          <p className="lf-caps lf-sm">
            {deadline
              ? t(`Kindly reply by ${deadline.en}`, `कृपया ${deadline.hi} तक उत्तर दें`)
              : t('Kindly reply', 'कृपया उत्तर दें')}
          </p>
          <h2>RSVP</h2>
          <p className="lf-it">
            {t('Shall we keep', 'बताइए, आपके लिए')}
            <br />
            {t('a place for you?', 'जगह रखें?')}
          </p>
          <div className="lf-trap" aria-hidden="true">
            <label>
              Website
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </label>
          </div>
          <label className="lf-caps lf-sm" htmlFor="lf-nm">
            {t('Your name', 'आपका नाम')}
          </label>
          <input
            id="lf-nm"
            ref={nameRef}
            autoComplete="name"
            maxLength={80}
            readOnly={Boolean(guest)}
            placeholder={t('Kavita Sharma', 'कविता शर्मा')}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <fieldset>
            <legend className="lf-caps lf-sm">{t('You are with', 'आप किस ओर से हैं')}</legend>
            <div className="lf-opts">
              {choice('radio', 'side', t("The bride's side", 'वधू पक्ष'), side === 'bride', () => setSide('bride'))}
              {choice('radio', 'side', t("The groom's side", 'वर पक्ष'), side === 'groom', () => setSide('groom'))}
              {choice('radio', 'side', t('Both', 'दोनों'), side === 'both', () => setSide('both'))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="lf-caps lf-sm">{t('Are you coming?', 'क्या आप आ रहे हैं?')}</legend>
            <div className="lf-opts">
              {choice('radio', 'come', t("Yes, I'll be there", 'जी हाँ, आएँगे'), attending, () => setAttending(true))}
              {choice('radio', 'come', t("Sorry, can't make it", 'नहीं आ पाएँगे'), !attending, () => setAttending(false))}
            </div>
          </fieldset>
          {attending && (
            <>
              {events.length > 1 && (
                <fieldset>
                  <legend className="lf-caps lf-sm">{t('Which celebrations?', 'कौन से समारोह?')}</legend>
                  <div className="lf-opts">
                    {events.map((event) => (
                      <label key={event.key}>
                        <input
                          type="checkbox"
                          checked={!skipped.includes(event.key)}
                          onChange={(e) =>
                            setSkipped((prev) =>
                              e.target.checked ? prev.filter((key) => key !== event.key) : [...prev, event.key],
                            )
                          }
                        />
                        {pick(event.name)}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              <p className="lf-caps lf-sm lf-lab">{t('How many of you, including you?', 'आपके साथ कुल कितने लोग?')}</p>
              <div className="lf-qty">
                <button
                  type="button"
                  disabled={party <= 1}
                  onClick={() => setParty(party - 1)}
                  aria-label={t('One fewer', 'एक कम')}
                >
                  &minus;
                </button>
                <output>{party}</output>
                <button
                  type="button"
                  disabled={party >= maxParty}
                  onClick={() => setParty(party + 1)}
                  aria-label={t('One more', 'एक और')}
                >
                  +
                </button>
              </div>
            </>
          )}
          <label className="lf-caps lf-sm" htmlFor="lf-nt">
            {t('Anything the hosts should know?', 'हमें कुछ बताना है?')}
          </label>
          <input
            id="lf-nt"
            maxLength={NOTE_MAX}
            placeholder={t('Vegetarian, arriving the day before', 'शाकाहारी, एक दिन पहले आ रहे हैं')}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <p id="lf-err" role="alert">
            {error}
          </p>
          <button className="lf-pill" disabled={busy}>
            {busy ? t('Sending', 'भेजा जा रहा है') : t('Send reply', 'उत्तर भेजें')}
          </button>
          <p className="lf-small">
            {live
              ? t('Only the hosts see your reply.', 'आपका जवाब केवल मेज़बान देखेंगे।')
              : t('This is a sample. Nothing is sent.', 'यह एक नमूना है। कुछ भेजा नहीं जाता।')}
          </p>
        </form>
        <svg className="lf-front" viewBox="0 0 360 270" aria-hidden="true">
          <use href="#lf-ef" />
        </svg>
        <svg className="lf-lid" viewBox="0 0 360 270" aria-hidden="true">
          <use href="#lf-el" />
        </svg>
        <div className="lf-stamp2" aria-hidden="true">
          {monogram}
        </div>
      </div>
      {sealed && (
        <div id="lf-thanks" tabIndex={-1} ref={thanksRef}>
          <h3>
            {sealed.attending
              ? t(`See you there, ${sealed.name}`, `जल्द मिलते हैं, ${sealed.name}`)
              : t(`We'll miss you, ${sealed.name}`, `आपकी कमी खलेगी, ${sealed.name}`)}
          </h3>
          <p>
            {sealed.attending
              ? t(
                  `We've saved ${sealed.party === 1 ? 'a place' : `${sealed.party} places`} for you: ${names}.`,
                  `आपके लिए ${sealed.party} जगह रखी है: ${names}।`,
                )
              : t('Thank you for letting us know.', 'बताने के लिए धन्यवाद।')}
          </p>
          {(guest || !live) && (
            <button type="button" className="lf-pill lf-sm" onClick={onChangeReply}>
              {t('Change my reply', 'उत्तर बदलें')}
            </button>
          )}
        </div>
      )}
    </>
  );
}

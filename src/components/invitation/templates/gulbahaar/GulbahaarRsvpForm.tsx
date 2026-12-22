'use client';

import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { PublicInvitation } from '@/lib/invitations/public';
import { ART } from './content';
import type { Bilingual, Ceremony } from './content';

type Choice = 'yes' | 'maybe' | 'no';

const CHOICES: Array<[Choice, string, string]> = [
  ['yes', 'Yes', 'हाँ'],
  ['maybe', 'Maybe', 'शायद'],
  ['no', 'No', 'नहीं'],
];

/** Used when the host has not added any events, so that a guest can still answer. */
const WEDDING_ONLY = [{ key: 'wedding', id: 'Wedding', name: { en: 'Wedding', hi: 'विवाह' } }];

interface GulbahaarRsvpFormProps {
  t: (en: string, hi: string) => string;
  pick: (value: Bilingual) => string;
  ceremonies: Ceremony[];
  /** Left out in the demo and in previews, where nothing is sent. */
  invitation?: PublicInvitation;
  guestName: string;
  onSent: () => void;
}

export default function GulbahaarRsvpForm({
  t,
  pick,
  ceremonies,
  invitation,
  guestName,
  onSent,
}: GulbahaarRsvpFormProps) {
  const guest = invitation?.guest;
  const maxParty = guest?.max_party_size || 10;
  const events: Array<Pick<Ceremony, 'key' | 'id' | 'name'>> = ceremonies.length ? ceremonies : WEDDING_ONLY;

  const [name, setName] = useState(guest?.display_name || guestName);
  const [phone, setPhone] = useState('');
  const [party, setParty] = useState(Math.min(2, maxParty));
  const [choices, setChoices] = useState<Record<string, Choice>>({});
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // spam trap
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState<{ update: boolean; attending: boolean } | null>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sent) doneRef.current?.focus({ preventScroll: true });
  }, [sent]);

  const choiceFor = (key: string): Choice => choices[key] || 'yes';

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError(t('Please enter your name.', 'कृपया अपना नाम लिखिए।'));
      return;
    }
    if (phone.trim() && !/^\d{7,15}$/.test(phone.replace(/[\s+\-()]/g, ''))) {
      setError(t('Please enter a valid mobile number.', 'कृपया सही मोबाइल नंबर लिखिए।'));
      return;
    }
    const named = (choice: Choice) => events.filter((ev) => choiceFor(ev.key) === choice).map((ev) => ev.id);
    const yes = named('yes');
    const maybe = named('maybe');
    const attending = yes.length + maybe.length > 0;

    if (invitation && !invitation.is_sample) {
      // The replies table has no columns for "maybe" and phone, so they travel with the message.
      const extra = [maybe.length ? `Maybe: ${maybe.join(', ')}` : '', phone.trim() ? `Ph: ${phone.trim()}` : '']
        .filter(Boolean)
        .join(' · ');
      const note = message.trim();
      const room = 300 - (extra ? extra.length + 3 : 0);
      setSending(true);
      try {
        const res = await fetch('/api/rsvp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            invitation_slug: invitation.slug,
            guest_slug: guest?.slug || null,
            name: guest ? guest.display_name : name.trim(),
            attending,
            party_size: attending ? party : 1,
            events_attending: yes,
            meal_preference: null,
            message: [note.slice(0, Math.max(0, room)), extra].filter(Boolean).join(' | ').slice(0, 300) || null,
            website,
          }),
        });
        const json = await res.json();
        if (!res.ok || json.error) {
          setError(json.error || t('Your reply was not saved. Please try again.', 'जवाब सहेजा नहीं गया। फिर कोशिश कीजिए।'));
          return;
        }
        setSent({ update: Boolean(json.is_update), attending });
      } catch {
        setError(t('We could not reach the server. Please try again.', 'सर्वर तक नहीं पहुँच सके। फिर कोशिश कीजिए।'));
        return;
      } finally {
        setSending(false);
      }
    } else {
      setSent({ update: false, attending });
    }
    onSent();
  }

  if (sent) {
    return (
      <div id="gb-done" tabIndex={-1} ref={doneRef}>
        <img src={`${ART}/rose1.webp`} alt="" />
        <h2>{sent.update ? t('Your reply is updated', 'जवाब बदल दिया गया है') : t('Thank you!', 'धन्यवाद!')}</h2>
        <p>
          {sent.attending
            ? t('We can’t wait to see you.', 'हम आपकी राह देखेंगे।')
            : t('We will miss you. Thank you for letting us know.', 'आपकी कमी खलेगी। बताने के लिए धन्यवाद।')}
        </p>
        <br />
        {(guest || !invitation) && (
          <button type="button" className="gb-btn" onClick={() => setSent(null)}>
            {t('Change reply', 'जवाब बदलें')}
          </button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      <div className="gb-trap" aria-hidden="true">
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
      <div>
        <label className="gb-f" htmlFor="gb-nm">
          {t('Your name', 'आपका नाम')}
        </label>
        <input
          type="text"
          id="gb-nm"
          autoComplete="name"
          required
          maxLength={80}
          readOnly={Boolean(guest)}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div>
        <label className="gb-f" htmlFor="gb-ph">
          {t('Mobile number', 'मोबाइल नंबर')}
        </label>
        <input
          type="tel"
          id="gb-ph"
          autoComplete="tel"
          inputMode="tel"
          maxLength={20}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>
      <div>
        <label className="gb-f" htmlFor="gb-gs">
          {t('How many of you are coming?', 'कितने लोग आएँगे?')}
        </label>
        <div className="gb-step">
          <button
            type="button"
            disabled={party <= 1}
            onClick={() => setParty(party - 1)}
            aria-label={t('One fewer', 'एक कम')}
          >
            −
          </button>
          <input type="text" id="gb-gs" inputMode="numeric" readOnly value={party} />
          <button
            type="button"
            disabled={party >= maxParty}
            onClick={() => setParty(party + 1)}
            aria-label={t('One more', 'एक और')}
          >
            +
          </button>
        </div>
      </div>
      <fieldset>
        <legend>{t('Which celebrations will you join?', 'किन उत्सवों में आएँगे?')}</legend>
        {events.map((ev) => (
          <div className="gb-ev" role="radiogroup" aria-label={pick(ev.name)} key={ev.key}>
            <span>{pick(ev.name)}</span>
            <div className="gb-seg">
              {CHOICES.map(([choice, en, hi]) => (
                <label key={choice}>
                  <input
                    type="radio"
                    name={`gb-${ev.key}`}
                    checked={choiceFor(ev.key) === choice}
                    onChange={() => setChoices((prev) => ({ ...prev, [ev.key]: choice }))}
                  />
                  <span>{t(en, hi)}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </fieldset>
      <div>
        <label className="gb-f" htmlFor="gb-ms">
          {t('A few words for us', 'हमारे लिए दो शब्द')}
        </label>
        <textarea id="gb-ms" maxLength={220} value={message} onChange={(e) => setMessage(e.target.value)} />
      </div>
      {error && (
        <p className="gb-err" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="gb-btn" disabled={sending}>
        {sending ? t('Sending', 'भेजा जा रहा है') : t('Send our reply', 'जवाब भेजें')}
      </button>
      <p className="gb-note">
        {invitation && !invitation.is_sample
          ? t('Your reply is shared with the hosts only.', 'आपका जवाब केवल मेज़बान देखेंगे।')
          : t(
              'This is a sample. The names, dates and photos are made up and nothing is sent.',
              'यह एक नमूना है। नाम, तारीख़ें और तस्वीरें काल्पनिक हैं और कुछ भेजा नहीं जाता।',
            )}
      </p>
    </form>
  );
}

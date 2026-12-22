'use client';

import { useEffect, useRef } from 'react';
import type { FormEvent } from 'react';
import { hindiEventName } from './content';

export type EventChoice = 'yes' | 'maybe' | 'no';

interface PalaceRsvpFormProps {
  hi: boolean;
  demoMode: boolean;
  isNamedGuest: boolean;
  events: Array<{ id?: string; name: string; name_hi?: string }>;
  choices: Record<string, EventChoice>;
  onChoice: (eventName: string, choice: EventChoice) => void;
  name: string;
  onName: (value: string) => void;
  phone: string;
  onPhone: (value: string) => void;
  partySize: number;
  maxParty: number;
  onPartySize: (value: number) => void;
  message: string;
  onMessage: (value: string) => void;
  website: string;
  onWebsite: (value: string) => void;
  submitting: boolean;
  error: string;
  submitted: { isUpdate: boolean } | null;
  attending: boolean;
  onChange: () => void;
  onSubmit: (event: FormEvent) => void;
  calendarHref: string;
  rsvpDeadline?: string;
}

const CHOICES: Array<[EventChoice, string, string]> = [
  ['yes', 'Yes', 'हाँ'],
  ['maybe', 'Maybe', 'शायद'],
  ['no', 'No', 'नहीं'],
];

/** The Mor Pankh look for the shared reply form. GuestRsvpForm keeps the answers and sends them. */
export default function PalaceRsvpForm(props: PalaceRsvpFormProps) {
  const { hi, demoMode, isNamedGuest, partySize, maxParty, submitted, submitting } = props;
  const t = (en: string, hiText: string) => (hi ? hiText : en);
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (submitted) doneRef.current?.focus({ preventScroll: true });
  }, [submitted]);

  if (submitted) {
    return (
      <div className="mp-done" ref={doneRef} tabIndex={-1}>
        <h2>{submitted.isUpdate ? t('Your reply is updated', 'आपका उत्तर बदल दिया गया है') : t('Thank you!', 'धन्यवाद!')}</h2>
        <p>
          {props.attending
            ? t(
                'We look forward to celebrating with you. Your lantern is flying over the palace with your name on it.',
                'हम आपकी राह देखेंगे। आपके नाम का दीप महल के ऊपर उड़ रहा है।',
              )
            : t(
                'Thank you for letting us know. Your blessings mean the world to us.',
                'बताने के लिए धन्यवाद। आपका आशीर्वाद हमारे लिए सब कुछ है।',
              )}
        </p>
        {demoMode && (
          <p className="mp-note">{t('This is a sample form, so nothing was sent.', 'यह नमूना है, कुछ भी भेजा नहीं गया।')}</p>
        )}
        <div className="mp-links">
          {(isNamedGuest || demoMode) && (
            <button type="button" className="mp-pill" onClick={props.onChange}>
              {t('Change my reply', 'उत्तर बदलें')}
            </button>
          )}
          {props.attending && (
            <a className="mp-pill mp-line" href={props.calendarHref} download="wedding.ics">
              {t('Add to calendar', 'कैलेंडर में जोड़ें')}
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <form className="mp-form" onSubmit={props.onSubmit}>
      <h2 style={{ margin: 0 }}>{t('Will You Join Us?', 'क्या आप आएँगे?')}</h2>
      <div className="mp-trap" aria-hidden="true">
        <label>
          Website
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={props.website}
            onChange={(e) => props.onWebsite(e.target.value)}
          />
        </label>
      </div>

      <label>
        <span className="mp-f">{t('Your name', 'आपका नाम')}</span>
        <input
          type="text"
          value={props.name}
          onChange={(e) => props.onName(e.target.value)}
          readOnly={isNamedGuest}
          required
          maxLength={80}
          autoComplete="name"
        />
      </label>

      <div className="mp-f2">
        <label>
          <span className="mp-f">{t('Phone number', 'फ़ोन नंबर')}</span>
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={20}
            value={props.phone}
            onChange={(e) => props.onPhone(e.target.value)}
          />
        </label>
        <div role="group" aria-label={t('Number of guests', 'मेहमानों की संख्या')}>
          <span className="mp-f">{t('Guests', 'मेहमान')}</span>
          <div className="mp-step">
            <button
              type="button"
              disabled={partySize <= 1}
              onClick={() => props.onPartySize(partySize - 1)}
              aria-label={t('One guest fewer', 'एक मेहमान कम')}
            >
              −
            </button>
            <output aria-live="polite">{partySize}</output>
            <button
              type="button"
              disabled={partySize >= maxParty}
              onClick={() => props.onPartySize(partySize + 1)}
              aria-label={t('One guest more', 'एक मेहमान और')}
            >
              +
            </button>
          </div>
        </div>
      </div>

      <fieldset>
        <legend className="mp-sr">{t('Which events will you attend?', 'आप किन कार्यक्रमों में आएँगे?')}</legend>
        {props.events.map((event, index) => {
          const label = hi ? event.name_hi || hindiEventName(event.name) : event.name;
          return (
            <div className="mp-ev" role="radiogroup" aria-label={label} key={event.id || `${event.name}-${index}`}>
              <span>{label}</span>
              <div className="mp-seg">
                {CHOICES.map(([choice, en, hiText]) => (
                  <label key={choice}>
                    <input
                      type="radio"
                      name={`palace-event-${index}`}
                      value={choice}
                      checked={(props.choices[event.name] || 'yes') === choice}
                      onChange={() => props.onChoice(event.name, choice)}
                    />
                    <span>{t(en, hiText)}</span>
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </fieldset>

      <label>
        <span className="mp-f">{t('Message', 'संदेश')}</span>
        <textarea maxLength={240} value={props.message} onChange={(e) => props.onMessage(e.target.value)} />
      </label>

      {props.error && (
        <p className="mp-error" role="alert">
          {props.error}
        </p>
      )}

      <button type="submit" className="mp-pill mp-send" disabled={submitting}>
        {submitting ? t('Sending', 'भेजा जा रहा है') : t('Send and release my lantern', 'उत्तर भेजें और अपना दीप छोड़ें')}
      </button>
      <p className="mp-note">
        {props.rsvpDeadline && `${t(`Please reply by ${props.rsvpDeadline}.`, `कृपया ${props.rsvpDeadline} तक उत्तर दें।`)} `}
        {demoMode
          ? t('This is a sample form, so nothing is sent.', 'यह नमूना है, कुछ भी भेजा नहीं जाता।')
          : t('Your reply is shared with the hosts only.', 'आपका उत्तर केवल मेज़बान देखेंगे।')}
      </p>
    </form>
  );
}

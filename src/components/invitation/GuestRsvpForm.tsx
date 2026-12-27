'use client';

import { useState } from 'react';
import { Calendar, Check, Heart, Loader2, Lock, AlertCircle, Info } from 'lucide-react';
import type { PublicInvitation } from '@/lib/invitations/public';
import { useInviteLanguage } from './shared/InviteLanguageContext';
import PalaceRsvpForm from './templates/mor-pankh-palace/PalaceRsvpForm';

const MEAL_OPTIONS = [
  '',
  'Pure Vegetarian',
  'Jain',
  'Vegetarian + Egg',
  'Non-Vegetarian',
  'No Preference',
];

type EventChoice = 'yes' | 'maybe' | 'no';

export default function GuestRsvpForm({
  invitation,
  variant = 'default',
  rsvpDeadline,
  demoMode = false,
  onSubmitted,
}: {
  invitation: PublicInvitation;
  variant?: 'default' | 'mor-pankh' | 'mor-pankh-palace';
  rsvpDeadline?: string;
  demoMode?: boolean;
  /** Called once a reply is accepted, with the name the guest gave. */
  onSubmitted?: (name: string) => void;
}) {
  const { lang } = useInviteLanguage();
  const isHindi = lang === 'hi';
  // Both Mor Pankh looks ask about each event and take a phone number.
  const asksPerEvent = variant === 'mor-pankh' || variant === 'mor-pankh-palace';
  const isNamedGuest = Boolean(invitation.guest);
  const maxParty = invitation.guest?.max_party_size || 10;
  const fallbackEvents = [
    { id: 'haldi', name: 'Haldi' },
    { id: 'sangeet', name: 'Sangeet' },
    { id: 'vivaah', name: 'Vivaah' },
    { id: 'reception', name: 'Reception' },
  ];
  // A real invitation never lists sample ceremonies.
  const emptyEvents =
    variant === 'mor-pankh-palace' || !(demoMode || invitation.is_sample)
      ? [{ id: 'wedding', name: 'Wedding', name_hi: 'विवाह' }]
      : fallbackEvents;
  const events: Array<{ id?: string; name: string; name_hi?: string }> =
    invitation.events?.length > 0 ? invitation.events : emptyEvents;

  const [name, setName] = useState(invitation.guest?.display_name || '');
  const [phone, setPhone] = useState('');
  const [attending, setAttending] = useState<boolean>(true);
  const [partySize, setPartySize] = useState<number>(1);
  const [eventsAttending, setEventsAttending] = useState<string[]>(
    events.map((e) => e.name).filter(Boolean)
  );
  const [eventChoices, setEventChoices] = useState<Record<string, EventChoice>>(() => {
    const initial: Record<string, EventChoice> = {};
    events.forEach((ev) => {
      if (ev.name) initial[ev.name] = 'yes';
    });
    return initial;
  });
  const [mealPreference, setMealPreference] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<{ isUpdate: boolean } | null>(null);

  function toggleEvent(eventName: string) {
    setEventsAttending((prev) =>
      prev.includes(eventName)
        ? prev.filter((e) => e !== eventName)
        : [...prev, eventName]
    );
  }

  function setEventChoice(eventName: string, choice: EventChoice) {
    setEventChoices((prev) => {
      const next = { ...prev, [eventName]: choice };
      const vals = Object.values(next);
      setAttending(vals.some((v) => v === 'yes' || v === 'maybe'));
      return next;
    });
  }

  function confirm(isUpdate: boolean) {
    setSubmitted({ isUpdate });
    onSubmitted?.(name.trim());
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (asksPerEvent && phone.trim()) {
      const digits = phone.replace(/[\s+\-()]/g, '');
      if (digits.length < 7 || digits.length > 15 || !/^\d+$/.test(digits)) {
        setError('Please enter a valid phone number.');
        return;
      }
    }

    if (invitation.is_sample) {
      confirm(false);
      return;
    }

    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }

    let finalAttending = attending;
    let finalEvents = attending ? eventsAttending : [];
    let finalMessage = message.trim();

    if (asksPerEvent) {
      const yesEvents = Object.entries(eventChoices)
        .filter(([, choice]) => choice === 'yes')
        .map(([evName]) => evName);
      const maybeEvents = Object.entries(eventChoices)
        .filter(([, choice]) => choice === 'maybe')
        .map(([evName]) => evName);
      finalAttending = yesEvents.length > 0 || maybeEvents.length > 0;
      finalEvents = yesEvents;

      const metaParts: string[] = [];
      if (maybeEvents.length > 0) metaParts.push(`Maybe: ${maybeEvents.join(', ')}`);
      if (phone.trim()) metaParts.push(`Ph: ${phone.trim()}`);
      if (metaParts.length > 0) {
        const suffix = metaParts.join(' · ');
        const combined = finalMessage ? `${finalMessage} | ${suffix}` : suffix;
        finalMessage = combined.slice(0, 300);
      }
    }

    if (demoMode) {
      confirm(false);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invitation_slug: invitation.slug,
          guest_slug: invitation.guest?.slug || null,
          name: isNamedGuest ? invitation.guest!.display_name : name.trim(),
          attending: finalAttending,
          party_size: finalAttending ? partySize : 1,
          events_attending: finalEvents,
          meal_preference: finalAttending && mealPreference ? mealPreference : null,
          message: finalMessage || null,
          website,
        }),
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        setError(json.error || 'Could not save your RSVP. Please try again.');
        setSubmitting(false);
        return;
      }

      confirm(Boolean(json.is_update));
    } catch {
      setError('Network error while sending your RSVP. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const demoDay = (invitation.wedding_date || '2027-02-14').slice(0, 10).replace(/-/g, '');
  const demoIcsHref = `data:text/calendar;charset=utf-8,${encodeURIComponent(
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Aahvaaan//Demo//EN',
      'BEGIN:VEVENT',
      `DTSTART;TZID=Asia/Kolkata:${demoDay}T163000`,
      `DTEND;TZID=Asia/Kolkata:${demoDay}T230000`,
      `SUMMARY:${invitation.bride_name} & ${invitation.groom_name} Wedding`,
      `LOCATION:${invitation.venue_name}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')
  )}`;
  const calendarHref = demoMode
    ? demoIcsHref
    : `/api/ics/${encodeURIComponent(invitation.slug)}?event=0`;

  if (variant === 'mor-pankh-palace') {
    return (
      <PalaceRsvpForm
        hi={isHindi}
        demoMode={demoMode || Boolean(invitation.is_sample)}
        isNamedGuest={isNamedGuest}
        events={events}
        choices={eventChoices}
        onChoice={setEventChoice}
        name={name}
        onName={(value) => !isNamedGuest && setName(value)}
        phone={phone}
        onPhone={setPhone}
        partySize={partySize}
        maxParty={maxParty}
        onPartySize={setPartySize}
        message={message}
        onMessage={setMessage}
        website={website}
        onWebsite={setWebsite}
        submitting={submitting}
        error={error}
        submitted={submitted}
        attending={attending}
        onChange={() => setSubmitted(null)}
        onSubmit={handleSubmit}
        calendarHref={calendarHref}
        rsvpDeadline={rsvpDeadline}
      />
    );
  }

  if (submitted && variant === 'mor-pankh') {
    return (
      <div className="mx-auto max-w-md text-center py-4">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#0E4D4F] text-[#E3D3AE] shadow-md">
          <Check size={22} />
        </div>
        <h3 className={`text-3xl font-semibold text-[#0E4D4F] ${isHindi ? 'font-hindi' : 'font-serif'}`}>
          {demoMode
            ? isHindi
              ? 'यह एक लाइव डेमो है'
              : 'This is a demo'
            : submitted.isUpdate
              ? isHindi
                ? 'आपका उत्तर अपडेट हो गया है'
                : 'Your RSVP is updated'
              : isHindi
                ? 'उत्तर देने के लिए धन्यवाद'
                : 'Thank You for Replying'}
        </h3>
        <p className="mt-2 font-body text-[15px] leading-relaxed text-[#4E4239]">
          {demoMode
            ? isHindi
              ? 'यह एक डेमो निमंत्रण है — कोई भी उत्तर सहेजा नहीं गया।'
              : 'This is a demo — no RSVP was saved to the database.'
            : attending
              ? `We look forward to celebrating with you${partySize > 1 ? ` (party of ${partySize})` : ''}.`
              : 'Thank you for letting us know. Your blessings mean the world to us.'}
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <a
            href={calendarHref}
            download={demoMode ? 'ananya-kabir-demo.ics' : true}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#0E4D4F] px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#FAF7F2] transition hover:bg-[#093839] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A70]"
          >
            <Calendar size={15} />
            {isHindi ? 'कैलेंडर में जोड़ें' : 'Add to calendar'}
          </a>
          {(isNamedGuest || demoMode) && (
            <button
              type="button"
              onClick={() => setSubmitted(null)}
              className="text-xs font-medium text-[#0E4D4F] underline underline-offset-4 hover:opacity-80"
            >
              {demoMode ? 'Reset demo form' : 'Update my reply'}
            </button>
          )}
        </div>
      </div>
    );
  }

  if (variant === 'mor-pankh') {
    return (
      <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-4 text-left">
        {demoMode && (
          <div className="flex items-start gap-2 rounded-xl border border-[#C8A253]/70 bg-[#FAF7F2] px-3 py-2 text-xs text-[#0E4D4F]">
            <Info size={15} className="mt-0.5 shrink-0 text-[#8E6F3E]" />
            <span>
              <strong>Demo Mode:</strong> Try filling this out — submits nothing to the server.
            </span>
          </div>
        )}
        {/* Honeypot field */}
        <div className="hidden" aria-hidden="true">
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

        {/* Name */}
        <label className="block border-b border-[#B69A70]/60 pb-1.5">
          <span className="flex items-center gap-1.5 font-serif text-[15px] font-semibold text-[#0E4D4F]">
            Name:
            {isNamedGuest && <Lock size={12} className="text-[#96752d]" aria-hidden="true" />}
          </span>
          <input
            type="text"
            value={name}
            onChange={(e) => !isNamedGuest && setName(e.target.value)}
            readOnly={isNamedGuest}
            maxLength={80}
            required
            placeholder="Full name or family name"
            className={`mt-1 w-full bg-transparent px-1 py-1.5 text-[15px] text-[#2F2925] placeholder:text-[#8E7D6A]/70 focus:outline-none ${
              isNamedGuest ? 'cursor-not-allowed opacity-85' : ''
            }`}
          />
        </label>

        {/* Phone */}
        <label className="block border-b border-[#B69A70]/60 pb-1.5">
          <span className="block font-serif text-[15px] font-semibold text-[#0E4D4F]">
            Phone:
          </span>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            maxLength={20}
            placeholder="+91 98765 43210"
            className="mt-1 w-full bg-transparent px-1 py-1.5 text-[15px] text-[#2F2925] placeholder:text-[#8E7D6A]/70 focus:outline-none"
          />
        </label>

        {/* Number of Guests */}
        <label className="block border-b border-[#B69A70]/60 pb-1.5">
          <span className="block font-serif text-[15px] font-semibold text-[#0E4D4F]">
            Number of Guests:
          </span>
          <select
            value={partySize}
            onChange={(e) => setPartySize(Number(e.target.value))}
            className="mt-1 w-full bg-transparent px-1 py-1.5 text-[15px] text-[#2F2925] focus:outline-none"
          >
            {Array.from({ length: maxParty }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'Guest' : 'Guests'}
              </option>
            ))}
          </select>
        </label>

        {/* Message */}
        <label className="block border-b border-[#B69A70]/60 pb-1.5">
          <span className="block font-serif text-[15px] font-semibold text-[#0E4D4F]">
            Message:
          </span>
          <textarea
            rows={2}
            maxLength={240}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share your blessings or arrival note…"
            className="mt-1 w-full resize-none bg-transparent px-1 py-1 text-[15px] text-[#2F2925] placeholder:text-[#8E7D6A]/70 focus:outline-none"
          />
        </label>

        {/* Royal Event Attendance Matrix: Event | Yes | Maybe | No */}
        <div className="pt-2 overflow-hidden rounded-lg border border-[#B69A70]">
          <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr] bg-[#0E4D4F] text-[#FAF7F2] text-xs font-serif tracking-wider">
            <div className="px-3 py-2.5 text-left font-semibold">Event</div>
            <div className="px-2 py-2.5 text-center font-semibold">Yes</div>
            <div className="px-2 py-2.5 text-center font-semibold">Maybe</div>
            <div className="px-2 py-2.5 text-center font-semibold">No</div>
          </div>
          <div className="divide-y divide-[#C8A253]/40 bg-[#FAF7F2]/80">
            {events.map((ev, idx) => {
              const evName = ev.name || `Event ${idx + 1}`;
              const current = eventChoices[evName] || 'yes';
              return (
                <div
                  key={ev.id || `${evName}-${idx}`}
                  className="grid grid-cols-[1.4fr_1fr_1fr_1fr] items-center text-[15px] text-[#0E4D4F]"
                >
                  <span className="px-3 py-2.5 font-serif font-medium truncate">
                    {evName}
                  </span>
                  {(['yes', 'maybe', 'no'] as EventChoice[]).map((option) => (
                    <label
                      key={option}
                      className="flex min-h-[42px] cursor-pointer items-center justify-center border-l border-[#C8A253]/30 hover:bg-[#0E4D4F]/5"
                    >
                      <input
                        type="radio"
                        name={`morpankh-ev-${idx}`}
                        value={option}
                        checked={current === option}
                        onChange={() => setEventChoice(evName, option)}
                        aria-label={`${evName}: ${option}`}
                        className="h-4 w-4 accent-[#0E4D4F] cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0E4D4F] to-[#1D6A6C] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF7F2] shadow-md transition hover:opacity-95 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A70]"
        >
          {submitting ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              Sending…
            </>
          ) : (
            <>
              <Heart size={14} />
              {isNamedGuest ? 'Confirm / Update RSVP' : 'Submit RSVP'}
            </>
          )}
        </button>

        <div className="pt-1 text-center space-y-1">
          {rsvpDeadline && (
            <p className="font-serif text-sm text-[#0E4D4F]">
              Please reply by <span className="font-script text-base">{rsvpDeadline}</span>
            </p>
          )}
          <p className="text-xs text-[#6B5E52]">
            Your reply is shared with the hosts only.
          </p>
        </div>
      </form>
    );
  }

  if (submitted) {
    return (
      <section className="mx-auto max-w-md rounded-3xl border-2 border-[#B69A70]/70 bg-[#fffdf5] p-7 text-center shadow-xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#0E4D4F] text-[#B69A70]">
          <Check size={24} />
        </div>
        <h3 className={`text-2xl font-semibold text-[#0E4D4F] ${isHindi ? 'font-hindi' : 'font-serif'}`}>
          {demoMode
            ? isHindi
              ? 'यह एक लाइव डेमो है'
              : 'This is a demo'
            : submitted.isUpdate
              ? 'Your RSVP is updated'
              : 'Thank you for replying'}
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed text-stone-600">
          {demoMode
            ? isHindi
              ? 'यह एक डेमो निमंत्रण है — कोई भी उत्तर सहेजा नहीं गया।'
              : 'This is a demo — no RSVP was saved to the database.'
            : attending
              ? `We look forward to celebrating with you${partySize > 1 ? ` (party of ${partySize})` : ''}.`
              : 'Thank you for letting us know. You will be missed at the celebrations.'}
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <a
            href={calendarHref}
            download={demoMode ? 'ananya-kabir-demo.ics' : true}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#0E4D4F] px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#FAF7F2] transition hover:bg-[#093839] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A70]"
          >
            <Calendar size={15} />
            {isHindi ? 'कैलेंडर में जोड़ें' : 'Add to calendar'}
          </a>

          {(isNamedGuest || demoMode) && (
            <button
              type="button"
              onClick={() => setSubmitted(null)}
              className="text-xs font-medium text-[#0E4D4F] underline underline-offset-4 hover:opacity-80"
            >
              {demoMode ? 'Reset demo form' : 'Update my reply'}
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-md rounded-3xl border-2 border-[#B69A70]/70 bg-[#fffdf5] p-6 sm:p-8 shadow-xl">
      <div className="text-center mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#96752d]">
          RSVP
        </p>
        <h2 className={`mt-1 text-3xl text-[#0E4D4F] ${isHindi ? 'font-hindi' : 'font-serif'}`}>
          {isHindi ? 'कृपया उत्तर दें' : 'Kindly Reply'}
        </h2>
        <p className="mt-1.5 text-[15px] text-stone-600">
          {demoMode
            ? 'This is a demo RSVP — submitting shows confirmation without saving to any database.'
            : `Let ${invitation.bride_name} & ${invitation.groom_name} know if you can join.`}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Honeypot field */}
        <div className="hidden" aria-hidden="true">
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

        {/* Name */}
        <label className="block">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-600">
            Your Name
            {isNamedGuest && <Lock size={12} className="text-[#96752d]" aria-hidden="true" />}
          </span>
          <input
            type="text"
            value={name}
            onChange={(e) => !isNamedGuest && setName(e.target.value)}
            readOnly={isNamedGuest}
            maxLength={80}
            required
            placeholder="Full name or family name"
            className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#B69A70] ${
              isNamedGuest
                ? 'border-stone-200 bg-stone-100 text-stone-700 cursor-not-allowed'
                : 'border-stone-300 bg-white text-stone-800'
            }`}
          />
        </label>

        {/* Attending Yes / No */}
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-2">
            Will you be attending?
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setAttending(true)}
              className={`min-h-11 rounded-lg border px-3 py-2 text-[15px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A70] ${
                attending
                  ? 'border-[#0E4D4F] bg-[#0E4D4F] text-white'
                  : 'border-stone-300 bg-white text-stone-700 hover:border-[#0E4D4F]'
              }`}
            >
              Yes, joyfully
            </button>
            <button
              type="button"
              onClick={() => setAttending(false)}
              className={`min-h-11 rounded-lg border px-3 py-2 text-[15px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A70] ${
                !attending
                  ? 'border-[#6B2D2D] bg-[#6B2D2D] text-white'
                  : 'border-stone-300 bg-white text-stone-700 hover:border-[#6B2D2D]'
              }`}
            >
              Regretfully no
            </button>
          </div>
        </div>

        {/* Conditional fields when attending */}
        {attending && (
          <>
            {/* Party size */}
            <label className="block">
              <span className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                Party Size (1–{maxParty})
              </span>
              <select
                value={partySize}
                onChange={(e) => setPartySize(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-[15px] text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#B69A70]"
              >
                {Array.from({ length: maxParty }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Guest' : 'Guests'}
                  </option>
                ))}
              </select>
            </label>

            {/* Per-event attendance checkboxes (optional) */}
            {events.length > 0 && (
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-2">
                  Events Attending (optional)
                </span>
                <div className="space-y-2 rounded-lg border border-stone-200 bg-white p-3">
                  {events.map((ev, idx) => {
                    const checked = eventsAttending.includes(ev.name);
                    return (
                      <label key={ev.id || idx} className="flex items-center gap-2.5 text-[15px] text-stone-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleEvent(ev.name)}
                          className="h-4 w-4 accent-[#0E4D4F]"
                        />
                        <span>{ev.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Meal preference (optional) */}
            <label className="block">
              <span className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                Meal Preference (optional)
              </span>
              <select
                value={mealPreference}
                onChange={(e) => setMealPreference(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-[15px] text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#B69A70]"
              >
                <option value="">Select preference…</option>
                {MEAL_OPTIONS.filter(Boolean).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}

        {/* Message */}
        <label className="block">
          <span className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
            Blessings or Note (optional)
          </span>
          <textarea
            rows={3}
            maxLength={300}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share your blessings or arrival note…"
            className="mt-1.5 w-full resize-none rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-[15px] text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#B69A70]"
          />
          <span className="block text-right text-xs text-stone-500">
            {message.length}/300
          </span>
        </label>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0E4D4F] to-[#1D6A6C] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-white shadow-md transition hover:opacity-95 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A70]"
        >
          {submitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Sending…
            </>
          ) : (
            <>
              <Heart size={15} />
              {isNamedGuest ? 'Confirm / Update RSVP' : 'Send RSVP'}
            </>
          )}
        </button>

        <p className="text-center text-xs text-stone-500">
          Your reply is shared with the hosts only.
        </p>
      </form>
    </section>
  );
}

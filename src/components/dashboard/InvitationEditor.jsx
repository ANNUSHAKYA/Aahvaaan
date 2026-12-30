'use client';

import { useState, useEffect, useCallback, useRef, useTransition } from 'react';
import dynamic from 'next/dynamic';
import NextImage from 'next/image';
import {
  ChevronRight, ChevronLeft, Check, Save, AlertCircle, Plus, Trash2,
  Copy, MessageCircle, Music, Image as ImageIcon, Users, Heart, MapPin,
  Eye, X, Upload, Play, Pause, Loader2, Globe, Smartphone, Sparkles, Wand2, Calendar
} from 'lucide-react';
import {
  saveDraft, publishInvitation, updateLive, createGuest, deleteGuest, archiveInvitation,
  setDraftPlan, markGuestSent, ensureDraftPreviewToken
} from '@/app/actions/invitations';
import { launchRazorpayCheckout } from '@/lib/payments/razorpayClient';
import { trackEvent } from '@/lib/analytics/track';
import siteConfig, { getPlanConfig, plans as planMatrix } from '@/lib/siteConfig';
import { resolveTemplateSlug, TEMPLATES as THEME_REGISTRY } from '@/lib/templates';
import { transliterateToDevanagari } from '@/lib/transliterate';
import { EVENT_PRESETS, buildPresetEvents } from '@/lib/eventPresets';
import MusicLibraryStep from '@/src/components/dashboard/MusicLibraryStep';
import VenueAutocompleteInput from '@/src/components/dashboard/VenueAutocompleteInput';
import DoneForYouSetupModal from '@/src/components/dashboard/DoneForYouSetupModal';
import QrCodeSvg from '@/src/components/ui/QrCodeSvg';

async function purchaseAddonPack(invitationId, packId, onSuccess, onError) {
  try {
    const res = await launchRazorpayCheckout({
      invitationId,
      packId,
      description: 'Aahvaaan Invitation Add-on Pack',
    });
    onSuccess(res.addonQuantity || 0);
  } catch (err) {
    onError(err?.message === 'AUTH_REQUIRED' ? 'Please sign in again to continue.' : (err?.message || 'Checkout error. Please try again.'));
  }
}

// Lazy-load the preview component
const MorPankhInvitation = dynamic(
  () => import('@/src/components/invitation/templates/MorPankhInvitation'),
  { ssr: false, loading: () => <div className="flex h-full items-center justify-center text-stone-400 text-sm">Loading preview…</div> }
);

const GulbahaarInvitation = dynamic(
  () => import('@/src/components/invitation/templates/gulbahaar/GulbahaarInvitation'),
  { ssr: false, loading: () => <div className="flex h-full items-center justify-center text-stone-400 text-sm">Loading preview…</div> }
);

const LifafaInvitation = dynamic(
  () => import('@/src/components/invitation/templates/lifafa/LifafaInvitation'),
  { ssr: false, loading: () => <div className="flex h-full items-center justify-center text-stone-400 text-sm">Loading preview…</div> }
);

const ShahiRajwadaTemplate = dynamic(
  () => import('@/src/components/templates/shahi-rajwada/ShahiRajwadaTemplate'),
  { ssr: false, loading: () => <div className="flex h-full items-center justify-center text-stone-400 text-sm">Loading preview…</div> }
);

// ─── Music tracks ─────────────────────────────────────────────────────────────
const MUSIC_TRACKS = [
  { id: 'shehnai-royal', label: 'Royal Shehnai & Sitar Melody', src: '/audio/shehnai-royal.mp3' },
  { id: 'flute-raag', label: 'Jashn-e-Bahaar Classical Flute', src: '/audio/flute-raag.mp3' },
  { id: 'sitar-symphony', label: 'Palace Sitar & Tanpura Drone', src: '/audio/sitar-symphony.mp3' },
];

const STEPS = [
  { id: 'couple', label: 'Couple', icon: Heart },
  { id: 'events', label: 'Events', icon: MapPin },
  { id: 'photos', label: 'Photos', icon: ImageIcon },
  { id: 'music', label: 'Music', icon: Music },
  { id: 'guests', label: 'Guests', icon: Users },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function cls(...args) { return args.filter(Boolean).join(' '); }

function newEvent() {
  return { id: crypto.randomUUID(), name: '', name_hi: '', date: '', time: '', venue: '', maps_url: '' };
}

function WhatsAppBtn({ href }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded-sm border border-green-600 px-3 py-1.5 text-xs font-medium text-green-700 transition hover:bg-green-50">
      <MessageCircle className="h-3 w-3" /> Share
    </a>
  );
}

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800); }}
      className="inline-flex items-center gap-1.5 rounded-sm border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-600 transition hover:bg-stone-50"
    >
      {copied ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
      {copied ? 'Copied' : 'Copy link'}
    </button>
  );
}

// ─── Step components ──────────────────────────────────────────────────────────

const WIZARD_SUBSTEPS = [
  { id: 'names', label: 'Names' },
  { id: 'date', label: 'Date' },
  { id: 'city', label: 'City' },
  { id: 'venue', label: 'Venue' },
  { id: 'families', label: 'Families' },
];

function StepCouple({ data, onChange }) {
  const [wizStep, setWizStep] = useState(0);
  const currentTemplate = resolveTemplateSlug(data.template_id);
  const hindi = data.hindi || {};
  const detailsObj = data.mor_pankh_details || {};
  const updateHindi = (field, value) =>
    onChange({ ...data, hindi: { ...hindi, [field]: value } });
  const updateDetail = (field, value) =>
    onChange({ ...data, mor_pankh_details: { ...detailsObj, [field]: value } });

  const wizCompletion = [
    Boolean(data.bride_name?.trim() && data.groom_name?.trim()),
    Boolean(data.wedding_date?.trim()),
    Boolean(data.city?.trim() || data.venue_name?.trim()),
    Boolean(data.venue_name?.trim() || data.maps_url?.trim()),
    Boolean(detailsObj.brideParents?.trim() || detailsObj.groomParents?.trim() || data.family_note?.trim()),
  ];
  const wizDoneCount = wizCompletion.filter(Boolean).length;
  const wizPercent = Math.round((wizDoneCount / WIZARD_SUBSTEPS.length) * 100);

  return (
    <div className="space-y-6">
      {/* ─── 5-STEP GUIDED SETUP PROGRESS BAR ─── */}
      <div className="rounded-md border border-stone-200 bg-[#FAF7F2] p-4 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold uppercase tracking-wider text-[#0E4D4F]">
            Guided Setup ({wizStep + 1} of 5 · {WIZARD_SUBSTEPS[wizStep].label})
          </span>
          <span className="font-semibold text-stone-600">{wizPercent}% filled</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0E4D4F] to-[#B69A70] transition-all duration-300"
            style={{ width: `${Math.max(12, wizPercent)}%` }}
          />
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {WIZARD_SUBSTEPS.map((ws, idx) => {
            const active = idx === wizStep;
            const filled = wizCompletion[idx];
            return (
              <button
                key={ws.id}
                type="button"
                onClick={() => setWizStep(idx)}
                className={cls(
                  'rounded-sm border px-2 py-1.5 text-[11px] font-medium transition flex items-center justify-center gap-1',
                  active
                    ? 'border-[#0E4D4F] bg-[#0E4D4F] text-white'
                    : filled
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
                )}
              >
                {filled && !active && <Check className="h-2.5 w-2.5" />}
                <span>{ws.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── SUB-STEP 1: NAMES & TEMPLATE ─── */}
      {wizStep === 0 && (
        <div className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-2">
              Invitation Design Theme
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => onChange({ ...data, template_id: 'mor-pankh' })}
                className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${
                  currentTemplate === 'mor-pankh'
                    ? 'border-[#0E4D4F] bg-[#0E4D4F]/5 ring-1 ring-[#0E4D4F]'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div className="relative w-12 h-12 rounded-md overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                  <NextImage src="/templates/mor-pankh/palace/cover.webp" alt="Mor Pankh" fill sizes="48px" className="object-cover" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold text-[#0E4D4F]">Mor Pankh</span>
                    {currentTemplate === 'mor-pankh' && <Check className="w-3.5 h-3.5 text-[#0E4D4F]" />}
                  </div>
                  <p className="text-[11px] text-stone-500">Peacock Teal & Gold</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onChange({ ...data, template_id: 'rajwada-sandhya' })}
                className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${
                  currentTemplate === 'rajwada-sandhya'
                    ? 'border-[#5A0E24] bg-[#5A0E24]/5 ring-1 ring-[#5A0E24]'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div className="relative w-12 h-12 rounded-md overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                  <NextImage src="/templates/shahi-rajwada/hero-mandap.webp" alt="Rajwada Sandhya" fill sizes="48px" className="object-cover" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold text-[#5A0E24]">Rajwada Sandhya</span>
                    {currentTemplate === 'rajwada-sandhya' && <Check className="w-3.5 h-3.5 text-[#5A0E24]" />}
                  </div>
                  <p className="text-[11px] text-stone-500">Maroon & Palace Gold</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onChange({ ...data, template_id: 'gulbahaar' })}
                className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${
                  currentTemplate === 'gulbahaar'
                    ? 'border-[#D11A66] bg-[#D11A66]/5 ring-1 ring-[#D11A66]'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div className="relative w-12 h-12 rounded-md overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                  <NextImage src="/templates/gulbahaar/cover.webp" alt="Gulbahaar" fill sizes="48px" className="object-cover" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold text-[#A90F52]">Gulbahaar</span>
                    {currentTemplate === 'gulbahaar' && <Check className="w-3.5 h-3.5 text-[#A90F52]" />}
                  </div>
                  <p className="text-[11px] text-stone-500">Palace Rose Garden</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onChange({ ...data, template_id: 'lifafa' })}
                className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${
                  currentTemplate === 'lifafa'
                    ? 'border-[#7A1024] bg-[#7A1024]/5 ring-1 ring-[#7A1024]'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div className="relative w-12 h-12 rounded-md overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                  <NextImage src="/templates/lifafa/cover.webp" alt="Lifafa" fill sizes="48px" className="object-cover" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold text-[#7A1024]">Lifafa</span>
                    {currentTemplate === 'lifafa' && <Check className="w-3.5 h-3.5 text-[#7A1024]" />}
                  </div>
                  <p className="text-[11px] text-stone-500">Wax-Sealed Envelope</p>
                </div>
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[['bride_name', "Bride's name", 50], ['groom_name', "Groom's name", 50]].map(([field, label, max]) => (
              <label key={field} className="flex flex-col gap-1">
                <span className="text-xs font-medium text-stone-600">{label}</span>
                <input
                  type="text" maxLength={max} value={data[field] || ''}
                  onChange={e => onChange({ ...data, [field]: e.target.value })}
                  placeholder={label}
                  className="rounded-sm border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none focus:ring-1 focus:ring-[#0E4D4F]"
                />
              </label>
            ))}
          </div>

          {/* Hindi names + Roman-to-Devanagari Helper */}
          <div className="rounded-sm border border-amber-200/80 bg-amber-50/40 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#6B2D2D]">Hindi Names — हिन्दी में नाम (Optional)</span>
              <span className="text-[11px] text-stone-500">Type Hinglish or click Convert</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ['bride_name', "Bride's name (हिन्दी)", data.bride_name, 'अनन्या'],
                ['groom_name', "Groom's name (हिन्दी)", data.groom_name, 'कबीर'],
              ].map(([field, label, engSource, ph]) => (
                <div key={field} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-stone-600">{label}</span>
                    <button
                      type="button"
                      onClick={() => updateHindi(field, transliterateToDevanagari(hindi[field]?.trim() || engSource || ''))}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B2D2D] hover:underline"
                    >
                      <Wand2 className="h-3 w-3" /> Convert to हिन्दी
                    </button>
                  </div>
                  <input
                    type="text" maxLength={80} value={hindi[field] || ''}
                    onChange={e => updateHindi(field, e.target.value)}
                    placeholder={ph}
                    className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── SUB-STEP 2: DATE & DEADLINE ─── */}
      {wizStep === 1 && (
        <div className="space-y-4">
          <p className="text-sm text-stone-500">Choose your main wedding date and optional RSVP deadline.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-stone-600">Wedding date *</span>
              <input
                type="date" value={data.wedding_date || ''}
                onChange={e => onChange({ ...data, wedding_date: e.target.value })}
                className="rounded-sm border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-stone-600">RSVP deadline (optional)</span>
              <input
                type="text" maxLength={80} value={detailsObj.rsvpDeadline || ''}
                onChange={e => updateDetail('rsvpDeadline', e.target.value)}
                placeholder="e.g. 31 January 2027"
                className="rounded-sm border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-stone-600">Couple hashtag (optional)</span>
            <input
              type="text" maxLength={80} value={detailsObj.hashtag || ''}
              onChange={e => updateDetail('hashtag', e.target.value)}
              placeholder="#KabirWedsAnanya"
              className="rounded-sm border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none sm:w-72"
            />
          </label>
        </div>
      )}

      {/* ─── SUB-STEP 3: CITY & HINDI VENUE/SHLOKA ─── */}
      {wizStep === 2 && (
        <div className="space-y-4">
          <p className="text-sm text-stone-500">Enter your celebration city and optional Hindi venue / shloka.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-stone-600">Wedding city *</span>
              <input
                type="text" maxLength={100} value={data.city || ''}
                onChange={e => onChange({ ...data, city: e.target.value })}
                placeholder="e.g. Jaipur, Rajasthan"
                className="rounded-sm border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none"
              />
            </label>
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-stone-600">Venue name (हिन्दी)</span>
                <button
                  type="button"
                  onClick={() => updateHindi('venue_name', transliterateToDevanagari(hindi.venue_name?.trim() || data.venue_name || data.city || ''))}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B2D2D] hover:underline"
                >
                  <Wand2 className="h-3 w-3" /> Convert to हिन्दी
                </button>
              </div>
              <input
                type="text" maxLength={150} value={hindi.venue_name || ''}
                onChange={e => updateHindi('venue_name', e.target.value)}
                placeholder="राजमहल गार्डन्स, जयपुर"
                className="rounded-sm border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-stone-600">Sacred shloka or blessing (हिन्दी)</span>
              <button
                type="button"
                onClick={() => updateHindi('shloka', transliterateToDevanagari(hindi.shloka?.trim() || ''))}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B2D2D] hover:underline"
              >
                <Wand2 className="h-3 w-3" /> Convert Roman text
              </button>
            </div>
            <input
              type="text" maxLength={240} value={hindi.shloka || ''}
              onChange={e => updateHindi('shloka', e.target.value)}
              placeholder="॥ श्री गणेशाय नमः ॥"
              className="rounded-sm border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* ─── SUB-STEP 4: VENUE AUTOCOMPLETE ─── */}
      {wizStep === 3 && (
        <div className="space-y-4">
          <p className="text-sm text-stone-500">
            Search your venue (stores Google Place ID &amp; Maps directions link) or type details below.
          </p>
          <VenueAutocompleteInput
            venueName={data.venue_name || ''}
            venueAddress={data.venue_address || ''}
            city={data.city || ''}
            placeId={data.place_id || ''}
            mapsUrl={data.maps_url || ''}
            onChangeVenue={(patch) => onChange({ ...data, ...patch })}
          />
          <div className="grid gap-3 sm:grid-cols-2 pt-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-stone-600">Instagram handle (optional)</span>
              <input
                type="text" maxLength={120} value={detailsObj.instagram || ''}
                onChange={e => updateDetail('instagram', e.target.value)}
                placeholder="@kabirwedsananya"
                className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-stone-600">Family contact phone</span>
              <input
                type="text" maxLength={40} value={detailsObj.contactNumber || ''}
                onChange={e => updateDetail('contactNumber', e.target.value)}
                placeholder="+91 98290 00108"
                className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none"
              />
            </label>
          </div>
        </div>
      )}

      {/* ─── SUB-STEP 5: FAMILIES & EDITABLE HEADINGS ─── */}
      {wizStep === 4 && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ['groomFullName', "Groom's full formal name", 'Chi. Kabir Sharma'],
              ['brideFullName', "Bride's full formal name", 'Sau. Ka. Ananya Mehta'],
              ['groomParents', "Groom's parents", 'Sunita & Rajesh Sharma'],
              ['brideParents', "Bride's parents", 'Kavita & Vikram Mehta'],
              ['groomGrandparents', "Groom's grandparents", 'Late Smt. Kamala & Shri Harihar Sharma'],
              ['brideGrandparents', "Bride's grandparents", 'Smt. Meenakshi & Shri Devendra Mehta'],
            ].map(([key, label, ph]) => (
              <label key={key} className="flex flex-col gap-1">
                <span className="text-xs font-medium text-stone-600">{label}</span>
                <input
                  type="text" maxLength={160}
                  value={detailsObj[key] || ''}
                  onChange={e => updateDetail(key, e.target.value)}
                  placeholder={ph}
                  className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none"
                />
              </label>
            ))}
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-stone-600">Family welcome note <span className="text-stone-400">(optional, 500 chars)</span></span>
            <textarea
              maxLength={500} rows={3} value={data.family_note || ''}
              onChange={e => onChange({ ...data, family_note: e.target.value })}
              placeholder="With the blessings of our families, we joyfully invite you…"
              className="rounded-sm border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none resize-none"
            />
          </label>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-stone-600">Family welcome note (हिन्दी)</span>
              <button
                type="button"
                onClick={() => updateHindi('family_note', transliterateToDevanagari(hindi.family_note?.trim() || data.family_note || ''))}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B2D2D] hover:underline"
              >
                <Wand2 className="h-3 w-3" /> Convert to हिन्दी
              </button>
            </div>
            <textarea
              maxLength={600} rows={2} value={hindi.family_note || ''}
              onChange={e => updateHindi('family_note', e.target.value)}
              placeholder="सपरिवार सादर आमंत्रित करते हैं।"
              className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none resize-none"
            />
          </div>

          {/* Editable Section Headings (Mor Pankh & Rajwada) */}
          <div className="grid gap-3 sm:grid-cols-2 pt-2 border-t border-stone-200">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-stone-600">Note section heading</span>
              <input
                type="text" maxLength={80}
                value={detailsObj.beforeYouComeHeading || ''}
                onChange={e => updateDetail('beforeYouComeHeading', e.target.value)}
                placeholder="Before You Come"
                className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-stone-600">Closing heading</span>
              <input
                type="text" maxLength={80}
                value={detailsObj.closingHeading || ''}
                onChange={e => updateDetail('closingHeading', e.target.value)}
                placeholder="See you at the palace"
                className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none"
              />
            </label>
          </div>
        </div>
      )}

      {/* Sub-step Prev / Next */}
      <div className="flex items-center justify-between border-t border-stone-100 pt-3">
        <button
          type="button"
          onClick={() => setWizStep((s) => Math.max(0, s - 1))}
          disabled={wizStep === 0}
          className="text-xs font-medium text-stone-500 hover:text-stone-800 disabled:opacity-30"
        >
          ← Previous detail
        </button>
        {wizStep < WIZARD_SUBSTEPS.length - 1 && (
          <button
            type="button"
            onClick={() => setWizStep((s) => Math.min(WIZARD_SUBSTEPS.length - 1, s + 1))}
            className="inline-flex items-center gap-1 rounded-sm bg-[#0E4D4F]/10 px-3 py-1.5 text-xs font-semibold text-[#0E4D4F] hover:bg-[#0E4D4F]/20"
          >
            <span>Next: {WIZARD_SUBSTEPS[wizStep + 1].label}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

function StepEvents({ data, onChange }) {
  const events = data.events || [];
  function update(idx, field, val) {
    const next = events.map((e, i) => i === idx ? { ...e, [field]: val } : e);
    onChange({ ...data, events: next });
  }
  function add() { onChange({ ...data, events: [...events, newEvent()] }); }
  function applyPreset(presetKey) {
    const presetRows = buildPresetEvents(
      presetKey,
      data.wedding_date || '',
      data.venue_name || '',
      data.maps_url || ''
    );
    onChange({ ...data, events: presetKey === 'custom' ? [...events, ...presetRows] : presetRows });
  }
  function remove(idx) { onChange({ ...data, events: events.filter((_, i) => i !== idx) }); }

  return (
    <div className="space-y-5">
      {/* One-Click Tradition Presets */}
      <div className="rounded-sm border border-stone-200 bg-[#FAF7F2] p-3.5 space-y-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0E4D4F] block">
          One-click ceremony presets
        </span>
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(EVENT_PRESETS).map(([key, info]) => (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(key)}
              className="rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-medium text-stone-700 hover:border-[#0E4D4F] hover:text-[#0E4D4F] transition"
            >
              {info.label} <span className="text-[10px] text-stone-400">({info.badge})</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-stone-500">Customize each ceremony or event below.</p>
        <button type="button" onClick={add}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0E4D4F] hover:underline">
          <Plus className="h-3.5 w-3.5" /> Add event
        </button>
      </div>
      {events.length === 0 && (
        <div className="rounded-sm border border-dashed border-stone-300 py-10 text-center text-sm text-stone-400">
          No events yet. Pick a preset above or click &ldquo;Add event&rdquo;.
        </div>
      )}
      {events.map((ev, idx) => (
        <div key={ev.id || idx} className="rounded-sm border border-stone-200 bg-stone-50 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide">Event {idx + 1}</span>
            <button type="button" onClick={() => remove(idx)} className="text-stone-400 hover:text-red-500">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-stone-500">Event name *</span>
              <input type="text" maxLength={60} value={ev.name}
                onChange={e => update(idx, 'name', e.target.value)}
                placeholder="e.g. Pheras & Vivaah"
                className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-sm focus:border-[#0E4D4F] focus:outline-none" />
            </label>
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-stone-500">Event name in Hindi</span>
                <button
                  type="button"
                  onClick={() => update(idx, 'name_hi', transliterateToDevanagari(ev.name_hi?.trim() || ev.name || ''))}
                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#6B2D2D] hover:underline"
                >
                  <Wand2 className="h-2.5 w-2.5" /> Convert
                </button>
              </div>
              <input type="text" maxLength={80} value={ev.name_hi || ''}
                onChange={e => update(idx, 'name_hi', e.target.value)}
                placeholder="उदा. फेरे एवं विवाह"
                className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-sm focus:border-[#0E4D4F] focus:outline-none" />
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-stone-500">Date</span>
              <input type="date" value={ev.date}
                onChange={e => update(idx, 'date', e.target.value)}
                className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-sm focus:border-[#0E4D4F] focus:outline-none" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-stone-500">Time</span>
              <input type="time" value={ev.time}
                onChange={e => update(idx, 'time', e.target.value)}
                className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-sm focus:border-[#0E4D4F] focus:outline-none" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-stone-500">Venue (max 100 chars)</span>
              <input type="text" maxLength={100} value={ev.venue}
                onChange={e => update(idx, 'venue', e.target.value)}
                placeholder="The Leela Palace, Jaipur"
                className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-sm focus:border-[#0E4D4F] focus:outline-none" />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-stone-500">Google Maps link</span>
              <input type="url" value={ev.maps_url || ''}
                onChange={e => update(idx, 'maps_url', e.target.value)}
                placeholder="https://maps.google.com/…"
                className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-sm focus:border-[#0E4D4F] focus:outline-none" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-stone-500">Dress code (optional)</span>
              <input type="text" maxLength={120} value={ev.dressCode || ''}
                onChange={e => update(idx, 'dressCode', e.target.value)}
                placeholder="Marigold Yellow & Ivory"
                className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-sm focus:border-[#0E4D4F] focus:outline-none" />
            </label>
          </div>
        </div>
      ))}
    </div>
  );
}

function StepPhotos({ data, onChange, invitationId }) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const photos = data.photos || [];
  const fileRef = useRef(null);

  async function handleFiles(files) {
    setUploadError('');
    if (photos.length >= 8) { setUploadError('Maximum 8 photos allowed.'); return; }
    setUploading(true);
    const newPaths = [...photos];
    for (const file of Array.from(files)) {
      if (newPaths.length >= 8) break;
      const form = new FormData();
      form.append('file', file);
      const res = await fetch(`/api/invitations/${invitationId}/photos`, { method: 'POST', body: form });
      const json = await res.json();
      if (json.error) { setUploadError(json.error); break; }
      newPaths.push(json.signedUrl || json.path);
    }
    onChange({ ...data, photos: newPaths });
    setUploading(false);
  }

  async function removePhoto(idx) {
    const path = photos[idx];
    onChange({ ...data, photos: photos.filter((_, i) => i !== idx) });
    // Best-effort delete from storage
    if (path && !path.startsWith('http')) {
      await fetch(`/api/invitations/${invitationId}/photos`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path }),
      });
    }
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-stone-500">Upload up to 8 photos (jpg, png, webp · max 3 MB each). They will appear in your invitation's gallery.</p>
      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
        className="flex flex-col items-center rounded-sm border-2 border-dashed border-stone-300 bg-stone-50 py-10 cursor-pointer hover:border-[#0E4D4F] transition"
      >
        <Upload className="h-8 w-8 text-stone-400 mb-2" />
        <p className="text-sm text-stone-500">Click or drag photos here</p>
        <p className="text-xs text-stone-400 mt-1">{photos.length}/8 uploaded</p>
        <input
          ref={fileRef} type="file" multiple accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={e => handleFiles(e.target.files)}
        />
      </div>
      {uploadError && <p className="text-sm text-red-600">{uploadError}</p>}
      {uploading && (
        <div className="flex items-center gap-2 text-sm text-stone-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Uploading…
        </div>
      )}
      {photos.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {photos.map((url, idx) => (
            <div key={idx} className="relative group aspect-square rounded-sm overflow-hidden border border-stone-200">
              {url.startsWith('http') ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={url} alt={`Photo ${idx + 1}`} className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full bg-stone-200 flex items-center justify-center text-xs text-stone-400">Photo {idx + 1}</div>
              )}
              <button
                type="button"
                onClick={() => removePhoto(idx)}
                className="absolute top-1 right-1 rounded-full bg-black/60 p-0.5 text-white opacity-0 group-hover:opacity-100 transition"
              >
                <X className="h-3 w-3" />
              </button>
              {url.startsWith('http') && (
                <div className="absolute inset-x-0 bottom-0 flex gap-0.5 bg-black/65 p-1 text-[9px] text-white opacity-0 group-hover:opacity-100 transition">
                  {[
                    ['groomPhoto', 'Groom'],
                    ['bridePhoto', 'Bride'],
                    ['venuePhoto', 'Venue'],
                  ].map(([slotKey, slotLabel]) => (
                    <button
                      key={slotKey}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onChange({
                          ...data,
                          mor_pankh_details: {
                            ...(data.mor_pankh_details || {}),
                            [slotKey]: url,
                          },
                        });
                      }}
                      className="flex-1 rounded bg-white/15 px-1 py-0.5 hover:bg-[#C8A253] hover:text-black"
                    >
                      {slotLabel}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StepMusic({ data, onChange }) {
  const [playing, setPlaying] = useState(null);
  const audioRef = useRef(null);

  function togglePlay(trackId, src) {
    if (playing === trackId) {
      audioRef.current?.pause();
      setPlaying(null);
    } else {
      if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = src; audioRef.current.play(); }
      setPlaying(trackId);
    }
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-stone-500">Choose background music for your invitation. Guests can toggle it on or off.</p>
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio ref={audioRef} onEnded={() => setPlaying(null)} className="hidden" />
      <div className="space-y-3">
        {MUSIC_TRACKS.map(track => (
          <label
            key={track.id}
            className={cls(
              'flex items-center gap-4 rounded-sm border p-4 cursor-pointer transition',
              data.music_choice === track.id
                ? 'border-[#0E4D4F] bg-[#0E4D4F]/5'
                : 'border-stone-200 bg-white hover:border-stone-300'
            )}
          >
            <input
              type="radio" name="music_choice" value={track.id}
              checked={data.music_choice === track.id}
              onChange={() => onChange({ ...data, music_choice: track.id })}
              className="accent-[#0E4D4F]"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-stone-800">{track.label}</p>
            </div>
            <button
              type="button"
              onClick={e => { e.preventDefault(); togglePlay(track.id, track.src); }}
              className="shrink-0 rounded-full border border-stone-300 p-1.5 text-stone-500 hover:border-[#0E4D4F] hover:text-[#0E4D4F] transition"
            >
              {playing === track.id ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
          </label>
        ))}
      </div>
    </div>
  );
}

function StepGuests({ invitationId, initialGuests, config, extraLinks, onAddonBought }) {
  const [guests, setGuests] = useState(initialGuests || []);
  const [name, setName] = useState('');
  const [partySize, setPartySize] = useState(2);
  const [bulkText, setBulkText] = useState('');
  const [bulkAdding, setBulkAdding] = useState(false);
  const [showBulkBox, setShowBulkBox] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState('');
  const [buyingPack, setBuyingPack] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [waLang, setWaLang] = useState('en');
  const csvRef = useRef(null);
  const [csvError, setCsvError] = useState('');

  const domain = config.domain || 'https://www.aahvaaan.com';
  const totalAllowed = config.namedLinksIncluded + (extraLinks || 0);
  const remaining = totalAllowed - guests.length;

  async function handleAdd(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setAdding(true); setAddError('');
    const res = await createGuest(invitationId, name.trim(), partySize);
    if (res.error) { setAddError(res.error); setAdding(false); return; }
    setGuests(prev => [...prev, res.guest]);
    setName(''); setPartySize(2); setAdding(false);
  }

  async function handleBulkPaste() {
    setCsvError('');
    const lines = bulkText.split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) return;
    setBulkAdding(true);
    let added = 0;
    for (const line of lines) {
      if (guests.length + added >= totalAllowed) {
        setCsvError(`Limit of ${totalAllowed} named links reached; imported first ${added}.`);
        break;
      }
      const parts = line.split(',').map(p => p.trim());
      const guestName = parts[0];
      const size = parseInt(parts[1], 10) || 2;
      if (!guestName) continue;
      const res = await createGuest(invitationId, guestName, Math.min(Math.max(1, size), 20));
      if (res.ok) {
        setGuests(prev => [...prev, res.guest]);
        added++;
      } else if (res.error) {
        setCsvError(res.error);
        break;
      }
    }
    setBulkText('');
    setShowBulkBox(false);
    setBulkAdding(false);
  }

  async function handleToggleSent(guest, nextSent) {
    setGuests(prev =>
      prev.map(g =>
        g.id === guest.id
          ? { ...g, delivery_status: nextSent ? 'sent' : 'pending', sent_at: nextSent ? new Date().toISOString() : null }
          : g
      )
    );
    await markGuestSent(guest.id, invitationId, nextSent);
  }

  async function handleDelete(guest) {
    setDeleting(guest.id);
    await deleteGuest(guest.id, invitationId);
    setGuests(prev => prev.filter(g => g.id !== guest.id));
    setDeleting(null);
  }

  async function handleCsvUpload(e) {
    setCsvError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.trim().split('\n').filter(l => l.trim());
    // Header detection: skip if first row contains "name" or "display"
    const hasHeader = /name|display|guest/i.test(lines[0]);
    const rows = hasHeader ? lines.slice(1) : lines;
    let added = 0;
    for (const row of rows) {
      if (guests.length + added >= totalAllowed) {
        setCsvError(`Only ${totalAllowed} named links allowed on your plan; added first ${added}.`);
        break;
      }
      const cols = row.split(',').map(c => c.replace(/"/g, '').trim());
      const guestName = cols[0];
      const size = parseInt(cols[1]) || 2;
      if (!guestName) continue;
      const res = await createGuest(invitationId, guestName, Math.min(Math.max(1, size), 20));
      if (res.ok) { setGuests(prev => [...prev, res.guest]); added++; }
    }
    e.target.value = '';
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-stone-500">
          Add named links for each family or guest ({remaining} remaining).
          Each link opens the invitation personalised for them.
        </p>
      </div>

      {/* Add form */}
      {remaining > 0 ? (
        <div className="space-y-3">
          <form onSubmit={handleAdd} className="flex flex-wrap items-end gap-3 rounded-sm border border-stone-200 bg-stone-50 p-4">
            <label className="flex flex-col gap-1 flex-1 min-w-36">
              <span className="text-[11px] font-medium text-stone-500">Guest / family name</span>
              <input
                type="text" value={name} onChange={e => setName(e.target.value)}
                maxLength={80} placeholder="e.g. Sharma Family"
                className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-sm focus:border-[#0E4D4F] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 w-28">
              <span className="text-[11px] font-medium text-stone-500">Party size</span>
              <input
                type="number" min={1} max={20} value={partySize}
                onChange={e => setPartySize(Number(e.target.value))}
                className="rounded-sm border border-stone-300 bg-white px-3 py-1.5 text-sm focus:border-[#0E4D4F] focus:outline-none"
              />
            </label>
            <button
              type="submit" disabled={adding || !name.trim()}
              className="inline-flex items-center gap-1.5 bg-[#0E4D4F] px-4 py-2 text-xs font-medium text-white disabled:opacity-50"
            >
              {adding ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Add
            </button>
            <button
              type="button" onClick={() => setShowBulkBox(v => !v)}
              className="inline-flex items-center gap-1.5 border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100"
            >
              Paste list
            </button>
            <button
              type="button" onClick={() => csvRef.current?.click()}
              className="inline-flex items-center gap-1.5 border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100"
            >
              <Upload className="h-3.5 w-3.5" /> CSV
            </button>
            <input ref={csvRef} type="file" accept=".csv" className="hidden" onChange={handleCsvUpload} />
          </form>

          {showBulkBox && (
            <div className="rounded-sm border border-stone-200 bg-[#FAF7F2] p-4 space-y-2">
              <span className="text-xs font-semibold text-[#0E4D4F] block">
                Paste guest names (one per line, optional party size like &ldquo;Verma Family, 4&rdquo;)
              </span>
              <textarea
                rows={4}
                value={bulkText}
                onChange={e => setBulkText(e.target.value)}
                placeholder={'Sharma Family, 4\nMehta Family\nRohan & Priya, 2'}
                className="w-full rounded-sm border border-stone-300 bg-white p-2.5 text-sm focus:border-[#0E4D4F] focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowBulkBox(false)}
                  className="px-3 py-1.5 text-xs text-stone-500 hover:text-stone-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={bulkAdding || !bulkText.trim()}
                  onClick={handleBulkPaste}
                  className="inline-flex items-center gap-1.5 bg-[#0E4D4F] px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {bulkAdding ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
                  Create Named Links
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-sm border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 space-y-2.5">
          <p>Named link limit reached ({totalAllowed} included).</p>
          <div className="flex flex-wrap gap-2">
            {(config.linksPacks || []).map((pack) => (
              <button
                key={pack.id}
                type="button"
                disabled={buyingPack}
                onClick={() => {
                  setBuyingPack(true);
                  setAddError('');
                  purchaseAddonPack(
                    invitationId,
                    pack.id,
                    (qty) => {
                      setBuyingPack(false);
                      onAddonBought?.(qty);
                    },
                    (err) => {
                      setBuyingPack(false);
                      setAddError(err);
                    }
                  );
                }}
                className="inline-flex items-center gap-1.5 rounded-sm bg-[#0E4D4F] px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
              >
                Buy {pack.label} (₹{pack.priceInr})
              </button>
            ))}
          </div>
        </div>
      )}

      {addError && <p className="text-sm text-red-600">{addError}</p>}
      {csvError && <p className="text-sm text-amber-700">{csvError}</p>}

      {/* Guest list */}
      {guests.length === 0 ? (
        <div className="rounded-sm border border-dashed border-stone-200 py-10 text-center text-sm text-stone-400">
          No guests added yet.
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 rounded-sm border border-stone-200 bg-stone-50/70 px-3 py-2 text-xs text-stone-600">
            <span>WhatsApp share message language:</span>
            <div className="inline-flex rounded border border-stone-300 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setWaLang('en')}
                className={cls('px-2.5 py-0.5 rounded-sm font-medium transition', waLang === 'en' ? 'bg-[#0E4D4F] text-white' : 'text-stone-600 hover:bg-stone-100')}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setWaLang('hi')}
                className={cls('px-2.5 py-0.5 rounded-sm font-medium transition', waLang === 'hi' ? 'bg-[#0E4D4F] text-white' : 'text-stone-600 hover:bg-stone-100')}
              >
                हिन्दी
              </button>
            </div>
          </div>
          <div className="divide-y divide-stone-100 rounded-sm border border-stone-200">
            {guests.map(guest => {
              const link = `${domain}/n/${guest.slug}`;
              const isSent = guest.delivery_status === 'sent' || Boolean(guest.sent_at);
              const message = waLang === 'hi'
                ? `सप्रेम नमस्ते ${guest.display_name}! हमारे विवाह उत्सव में आप सपरिवार सादर आमंत्रित हैं। अपना व्यक्तिगत निमंत्रण पत्र यहाँ देखें: ${link}`
                : `Namaste ${guest.display_name}! You are warmly invited to our wedding celebrations. Open your personal invitation here: ${link}`;
              const waHref = `https://wa.me/?text=${encodeURIComponent(message)}`;
            return (
              <div key={guest.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-stone-800 truncate">{guest.display_name}</p>
                    {isSent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        <Check className="h-2.5 w-2.5" /> Sent
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-400 truncate">{link}</p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2 text-xs text-stone-500">
                  <span className="rounded bg-stone-100 px-2 py-0.5">Party of {guest.max_party_size}</span>
                  <CopyBtn text={link} />
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleToggleSent(guest, true)}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-green-600 px-3 py-1.5 text-xs font-medium text-green-700 transition hover:bg-green-50"
                  >
                    <MessageCircle className="h-3 w-3" /> Send on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => handleToggleSent(guest, !isSent)}
                    className={cls(
                      'rounded-sm border px-2.5 py-1.5 text-[11px] font-medium transition',
                      isSent
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'border-stone-200 bg-white text-stone-500 hover:bg-stone-50'
                    )}
                  >
                    {isSent ? 'Sent ✓' : 'Mark sent'}
                  </button>
                  <button
                    type="button" onClick={() => handleDelete(guest)}
                    disabled={deleting === guest.id}
                    className="p-1 text-stone-400 hover:text-red-500 disabled:opacity-40"
                  >
                    {deleting === guest.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Full-screen draft preview ───────────────────────────────────────────────

function PreviewOverlay({ onClose, children }) {
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement;
    const { overflow } = document.body.style;
    const onKey = (e) => { if (e.key === 'Escape') onCloseRef.current(); };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', onKey);
      opener?.focus?.();
    };
  }, []);

  return (
    <div role="dialog" aria-modal="true" aria-label="Invitation preview" className="fixed inset-0 z-50 flex flex-col bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-stone-200 px-4 py-2.5">
        <span className="flex items-center gap-2 text-xs font-medium text-stone-500">
          <Eye className="h-3.5 w-3.5 text-stone-400" /> Draft preview · only you can see this
        </span>
        <button
          ref={closeRef} type="button" onClick={onClose}
          className="inline-flex items-center gap-1.5 border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50 transition"
        >
          <X className="h-3.5 w-3.5" /> Close
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}

// ─── Main Editor ──────────────────────────────────────────────────────────────

export default function InvitationEditor({ invitation, initialDraft, initialGuests, config }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    bride_name: '',
    groom_name: '',
    family_note: '',
    wedding_date: '',
    events: [],
    photos: [],
    music_choice: '',
    music_meta: null,
    venue_name: '',
    venue_address: '',
    place_id: '',
    city: '',
    maps_url: '',
    // A draft started from the dashboard has no design of its own yet.
    template_id: invitation.template_id || 'mor-pankh',
    ...initialDraft,
  });
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved' | 'saving' | 'error'
  const [publishState, setPublishState] = useState({
    status: invitation.status,
    live_updates_used: invitation.live_updates_used || 0,
    edit_window_ends_at: invitation.edit_window_ends_at,
  });
  const [extraLinks, setExtraLinks] = useState(0);
  const [extraUpdates, setExtraUpdates] = useState(0);
  const [isPaid, setIsPaid] = useState(Boolean(config.isPaid));
  const [activePlan, setActivePlan] = useState(getPlanConfig(config.plan || invitation.plan).id);
  const [switchingPlan, setSwitchingPlan] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [publishError, setPublishError] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [phonePreviewToken, setPhonePreviewToken] = useState(config.draftPreviewToken || invitation.draft_preview_token || '');
  const [loadingToken, setLoadingToken] = useState(false);

  async function handleOpenPhonePreview() {
    setPhoneModalOpen(true);
    if (!phonePreviewToken) {
      setLoadingToken(true);
      const res = await ensureDraftPreviewToken(invitation.id);
      if (res?.token) setPhonePreviewToken(res.token);
      setLoadingToken(false);
    }
  }

  const originBase =
    typeof window !== 'undefined' ? window.location.origin : (config.domain || 'https://www.aahvaaan.com');
  const phonePreviewUrl = phonePreviewToken
    ? `${originBase}/preview/${phonePreviewToken}`
    : `${originBase}/i/${invitation.slug}`;

  const activeTemplateId = resolveTemplateSlug(data.template_id || invitation.template_id);
  const activePlanCfg = getPlanConfig(activePlan);
  const effectiveIsUnlimited = activePlanCfg.liveUpdates === 'unlimited';
  const effectiveConfig = {
    ...config,
    plan: activePlanCfg.id,
    planName: activePlanCfg.name,
    planPrice: activePlanCfg.priceInr,
    windowMonths: activePlanCfg.windowMonths,
    isUnlimitedUpdates: effectiveIsUnlimited,
    namedLinksIncluded: activePlanCfg.namedLinks + (invitation.extra_named_links || 0),
    liveUpdatesIncluded: effectiveIsUnlimited
      ? null
      : Number(activePlanCfg.liveUpdates) + (invitation.extra_live_updates || 0),
  };

  async function handleSelectPlan(nextPlanId) {
    if (isPaid) return;
    const safeId = getPlanConfig(nextPlanId).id;
    setActivePlan(safeId);
    setPublishError('');
    setSwitchingPlan(true);
    const res = await setDraftPlan(invitation.id, safeId);
    setSwitchingPlan(false);
    if (res?.error) {
      setPublishError(res.error);
    }
  }

  const saveTimerRef = useRef(null);
  const isDirtyRef = useRef(false);

  // ── Autosave (3-second debounce) ──
  const triggerSave = useCallback((latestData) => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSaveStatus('saving');
    saveTimerRef.current = setTimeout(async () => {
      const result = await saveDraft(invitation.id, latestData);
      setSaveStatus(result.error ? 'error' : 'saved');
    }, 3000);
  }, [invitation.id]);

  function handleDataChange(newData) {
    setData(newData);
    isDirtyRef.current = true;
    triggerSave(newData);
  }

  // Save on unmount
  useEffect(() => {
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  }, []);

  // ── Publish (with Razorpay gate when PAYMENTS_ENABLED=true and unpaid) ──
  async function handlePublish() {
    setPublishing(true); setPublishError('');
    // Force-save first
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    await saveDraft(invitation.id, data);

    if (config.paymentsEnabled && !isPaid) {
      try {
        const payRes = await launchRazorpayCheckout({
          invitationId: invitation.id,
          planId: activePlan,
          templateId: data.template_id || invitation.template_id,
          description: `${activePlanCfg.name} Wedding Invitation Plan`,
        });
        setIsPaid(true);
        if (payRes?.alreadyPaid) {
          if (payRes.planId) setActivePlan(getPlanConfig(payRes.planId).id);
        } else {
          trackEvent('payment_success', {
            plan: activePlan,
            testMode: Boolean(payRes?.testMode),
          });
        }
      } catch (err) {
        setPublishError(
          err?.message === 'AUTH_REQUIRED'
            ? 'Please sign in again to complete payment.'
            : (err?.message || 'Payment failed or cancelled.')
        );
        setPublishing(false);
        return;
      }
    }

    const res = await publishInvitation(invitation.id, activePlan);
    if (res.error) { setPublishError(res.error); setPublishing(false); return; }
    trackEvent('invitation_published', {
      template: data.template_id || invitation.template_id || 'mor-pankh',
      plan: activePlan,
    });
    setPublishState(prev => ({ ...prev, status: 'published' }));
    setPublishing(false);
  }

  // ── Live update ──
  async function handleUpdateLive() {
    setUpdating(true); setPublishError('');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    await saveDraft(invitation.id, data);
    const res = await updateLive(invitation.id);
    if (res.error) { setPublishError(res.error); setUpdating(false); return; }
    setPublishState(prev => ({ ...prev, live_updates_used: (prev.live_updates_used || 0) + 1 }));
    setUpdating(false);
  }

  const updatesUsed = publishState.live_updates_used || 0;
  const isUnlimitedUpdates = effectiveIsUnlimited;
  const totalUpdatesAllowed = isUnlimitedUpdates ? Infinity : (effectiveConfig.liveUpdatesIncluded + extraUpdates);
  const updatesLeft = isUnlimitedUpdates ? null : Math.max(0, totalUpdatesAllowed - updatesUsed);
  const windowOpen = !publishState.edit_window_ends_at || new Date(publishState.edit_window_ends_at) > new Date();
  const canUpdateLive = publishState.status === 'published' && (isUnlimitedUpdates || updatesLeft > 0) && windowOpen && !invitation.editing_locked;

  const isPublished = publishState.status === 'published';

  // Build preview props from draft data (matches MorPankhInvitation content prop)
  const previewContent = {
    brideName: data.bride_name || 'Ananya',
    groomName: data.groom_name || 'Kabir',
    familyNote: data.family_note || '',
    hindi: data.hindi || null,
    weddingDate: data.wedding_date || '2027-02-14',
    venue: data.venue_name || undefined,
    address: data.venue_address || undefined,
    maps_url: data.maps_url || undefined,
    gallery: data.photos?.length > 0 ? data.photos : undefined,
    events: data.events?.length > 0 ? data.events : undefined,
    audioTrack: data.music_meta?.audio_url || undefined,
    musicChoice: data.music_choice || undefined,
    musicMeta: data.music_meta || undefined,
    morPankhDetails: data.mor_pankh_details || undefined,
    template_slug: resolveTemplateSlug(data.template_id || invitation.template_id),
  };

  const preview = previewContent.template_slug === 'gulbahaar' ? (
    <GulbahaarInvitation
      content={{ ...previewContent, weddingDate: data.wedding_date || undefined }}
      isPreview
    />
  ) : previewContent.template_slug === 'lifafa' ? (
    <LifafaInvitation
      content={{ ...previewContent, weddingDate: data.wedding_date || undefined }}
      isPreview
    />
  ) : previewContent.template_slug === 'rajwada-sandhya' ? (
    <ShahiRajwadaTemplate
      theme={THEME_REGISTRY['rajwada-sandhya']}
      content={previewContent}
      isPreview
    />
  ) : (
    <MorPankhInvitation content={previewContent} isPreview />
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <a href="/dashboard" className="text-xs text-stone-400 hover:text-[#0E4D4F] transition">
              ← Dashboard
            </a>
            <span className="text-stone-200">|</span>
            <span className="text-sm font-medium text-stone-700">
              {data.bride_name && data.groom_name
                ? `${data.bride_name} & ${data.groom_name}`
                : 'New Invitation'}
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <span className={cls(
              'text-xs font-medium',
              saveStatus === 'saved' ? 'text-emerald-600' : saveStatus === 'saving' ? 'text-stone-400' : 'text-red-500'
            )}>
              {saveStatus === 'saved' ? '✓ Saved' : saveStatus === 'saving' ? 'Saving…' : '⚠ Save failed'}
            </span>
            <button
              type="button"
              onClick={handleOpenPhonePreview}
              className="inline-flex items-center gap-1.5 border border-[#0E4D4F]/40 bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#0E4D4F] hover:bg-[#0E4D4F]/10 transition"
            >
              <Smartphone className="h-3.5 w-3.5" /> Preview on my phone
            </button>
            <DoneForYouSetupModal
              invitationId={invitation.id}
              defaultCoupleNames={data.bride_name && data.groom_name ? `${data.bride_name} & ${data.groom_name}` : ''}
              defaultWeddingDate={data.wedding_date || ''}
              defaultCity={data.city || ''}
              triggerClassName="hidden lg:inline-flex items-center gap-1.5 border border-[#B69A70] bg-white px-3 py-1.5 text-xs font-medium text-[#512D38] hover:bg-[#FAF7F2] transition"
              triggerLabel={`Setup Help (${siteConfig.addons.doneForYouSetup.priceDisplay})`}
            />
            <a
              href={`/dashboard/invitations/${invitation.id}/analytics`}
              className="hidden sm:inline-flex items-center gap-1.5 border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50 transition"
            >
              Analytics
            </a>
            <a
              href={`/dashboard/invitations/${invitation.id}/rsvps`}
              className="inline-flex items-center gap-1.5 border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50 transition"
            >
              <Users className="h-3.5 w-3.5" /> RSVPs
            </a>
            <button
              type="button" onClick={() => setShowPreview(true)}
              className="hidden md:inline-flex items-center gap-1.5 border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50 transition"
            >
              <Eye className="h-3.5 w-3.5" /> Preview
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 md:grid md:grid-cols-[1fr_380px] md:gap-8 lg:grid-cols-[1fr_420px]">
        {/* ── Left: Steps ── */}
        <div>
          {/* Step tabs */}
          <nav className="mb-8 flex gap-1 overflow-x-auto pb-1" aria-label="Editor steps">
            {STEPS.map((s, idx) => {
              const Icon = s.icon;
              const active = idx === step;
              const done = idx < step;
              return (
                <button
                  key={s.id} type="button"
                  onClick={() => setStep(idx)}
                  className={cls(
                    'inline-flex shrink-0 items-center gap-1.5 rounded-sm px-3.5 py-2 text-xs font-medium transition',
                    active ? 'bg-[#0E4D4F] text-white' : done ? 'bg-[#0E4D4F]/10 text-[#0E4D4F]' : 'bg-white border border-stone-200 text-stone-500 hover:border-stone-300'
                  )}
                >
                  {done ? <Check className="h-3 w-3" /> : <Icon className="h-3 w-3" />}
                  {s.label}
                </button>
              );
            })}
          </nav>

          {/* Step content */}
          <div className="rounded-sm border border-stone-200 bg-white p-6">
            <h2 className="mb-6 font-cormorant text-2xl font-semibold text-[#0E4D4F]">
              {STEPS[step].label}
            </h2>

            {step === 0 && <StepCouple data={data} onChange={handleDataChange} />}
            {step === 1 && <StepEvents data={data} onChange={handleDataChange} />}
            {step === 2 && <StepPhotos data={data} onChange={handleDataChange} invitationId={invitation.id} />}
            {step === 3 && (
              <MusicLibraryStep
                data={data}
                onChange={handleDataChange}
                invitationId={invitation.id}
                plan={activePlan}
                isPaid={isPaid}
                onSelectPlan={handleSelectPlan}
              />
            )}
            {step === 4 && (
              <StepGuests
                invitationId={invitation.id}
                initialGuests={initialGuests}
                config={effectiveConfig}
                extraLinks={extraLinks}
                onAddonBought={(qty) => setExtraLinks((prev) => prev + qty)}
              />
            )}
          </div>

          {/* Step nav */}
          <div className="mt-4 flex items-center justify-between">
            <button
              type="button" onClick={() => setStep(s => Math.max(0, s - 1))}
              disabled={step === 0}
              className="inline-flex items-center gap-1.5 border border-stone-300 px-4 py-2 text-sm font-medium text-stone-600 disabled:opacity-30 hover:bg-stone-50 transition"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
            {step < STEPS.length - 1 ? (
              <button
                type="button" onClick={() => setStep(s => s + 1)}
                className="inline-flex items-center gap-1.5 bg-[#0E4D4F] px-4 py-2 text-sm font-medium text-white hover:bg-[#0d3f41] transition"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          {/* Publish bar */}
          <div className="mt-8 rounded-sm border border-stone-200 bg-white p-5 space-y-4">
            {!isPublished && !isPaid && (
              <div className="rounded-sm border border-stone-200 bg-[#FAF7F2] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#0E4D4F]">
                      Choose plan to publish
                    </span>
                    <p className="text-[11px] text-stone-500">
                      Editing and preview are free — pay only when you publish. {siteConfig.gstNote}
                    </p>
                  </div>
                  {switchingPlan && <span className="text-[11px] text-stone-500">Updating plan…</span>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {Object.values(planMatrix).map((pl) => {
                    const selected = activePlan === pl.id;
                    return (
                      <button
                        key={pl.id}
                        type="button"
                        onClick={() => handleSelectPlan(pl.id)}
                        className={cls(
                          'rounded-sm border p-3 text-left transition cursor-pointer',
                          selected
                            ? 'border-[#0E4D4F] bg-white ring-1 ring-[#0E4D4F]'
                            : 'border-stone-200 bg-white/70 hover:border-stone-400'
                        )}
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-[#0E4D4F]">
                          <span>{pl.name}</span>
                          <span>{pl.priceDisplay}</span>
                        </div>
                        <ul className="mt-1.5 space-y-0.5 text-[11px] text-stone-600">
                          <li>• {pl.namedLinks} named {pl.namedLinks === 1 ? 'link' : 'links'}</li>
                          <li>• {pl.liveUpdates === 'unlimited' ? 'Unlimited updates' : `${pl.liveUpdates} live ${pl.liveUpdates === 1 ? 'update' : 'updates'}`}</li>
                          <li>• {pl.windowMonths}-month edit window</li>
                          <li>• {pl.customAudio ? 'Custom audio included' : 'Curated music'}</li>
                          <li>• {pl.supportLabel}</li>
                        </ul>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-stone-800">
                  {isPublished ? 'Your invitation is live 🎉' : 'Ready to publish?'}
                </h3>
                {isPublished ? (
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <a
                      href={`/i/${invitation.slug}`} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-[#0E4D4F] underline flex items-center gap-1"
                    >
                      <Globe className="h-3 w-3" /> View live
                    </a>
                    <span className="text-xs text-stone-500">
                      {activePlanCfg.name} Plan ·{' '}
                      {isUnlimitedUpdates
                        ? 'Unlimited live updates'
                        : `${updatesLeft} live update${updatesLeft !== 1 ? 's' : ''} remaining`}
                    </span>
                  </div>
                ) : (
                  <p className="mt-0.5 text-xs text-stone-500">
                    {config.paymentsEnabled
                      ? isPaid
                        ? `${activePlanCfg.name} Plan paid · Ready to go live.`
                        : `${activePlanCfg.name} Plan (${activePlanCfg.priceDisplay}) · Pay via Razorpay to publish.`
                      : `Test mode — publish is free (${activePlanCfg.name} Plan limits apply).`}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                {!isPublished && (
                  <button
                    type="button" onClick={handlePublish} disabled={publishing || switchingPlan}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6B2D2D] to-[#B69A70] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60 transition hover:opacity-90"
                  >
                    {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                    {config.paymentsEnabled
                      ? isPaid
                        ? 'Publish'
                        : `Pay ${activePlanCfg.priceDisplay} & Publish`
                      : `Publish (${activePlanCfg.name} Test Mode)`}
                  </button>
                )}
                {isPublished && (
                  <>
                    <button
                      type="button" onClick={handleUpdateLive}
                      disabled={updating || !canUpdateLive}
                      className="inline-flex items-center gap-2 border border-[#0E4D4F] px-4 py-2 text-sm font-medium text-[#0E4D4F] disabled:opacity-40 transition hover:bg-[#0E4D4F]/5"
                    >
                      {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                      Update live
                    </button>
                    {!isUnlimitedUpdates && updatesLeft === 0 && (config.updatesPacks || []).map((pack) => (
                      <button
                        key={pack.id}
                        type="button"
                        onClick={() => purchaseAddonPack(
                          invitation.id,
                          pack.id,
                          (qty) => setExtraUpdates((prev) => prev + qty),
                          (err) => setPublishError(err)
                        )}
                        className="inline-flex items-center gap-1.5 bg-[#0E4D4F] px-3.5 py-2 text-xs font-medium text-white hover:opacity-90"
                      >
                        Buy {pack.label} (₹{pack.priceInr})
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={archiving}
                      onClick={async () => {
                        setArchiving(true);
                        const res = await archiveInvitation(invitation.id);
                        if (res?.ok) setPublishState((prev) => ({ ...prev, status: 'archived' }));
                        setArchiving(false);
                      }}
                      className="inline-flex items-center gap-1.5 border border-stone-300 px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-50 disabled:opacity-40"
                    >
                      {archiving ? 'Archiving…' : 'Archive'}
                    </button>
                  </>
                )}
              </div>
            </div>
            {publishError && (
              <div className="mt-3 flex items-start gap-2 rounded-sm border border-red-200 bg-red-50 p-2.5 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {publishError}
              </div>
            )}
          </div>
        </div>

        {/* ── Right: Preview (desktop) ── */}
        <div className="hidden md:block">
          <div className="sticky top-20 flex h-[calc(100vh-6rem)] flex-col overflow-hidden rounded-sm border border-stone-200 bg-white">
            <div className="border-b border-stone-100 px-4 py-2.5 flex items-center gap-2">
              <Eye className="h-3.5 w-3.5 text-stone-400" />
              <span className="text-xs font-medium text-stone-500">Live preview</span>
            </div>
            {/* One copy at a time, so that sound and animation never run twice. */}
            <div className="min-h-0 flex-1 overflow-y-auto">{!showPreview && preview}</div>
          </div>
        </div>
      </div>

      {/* Mobile preview button */}
      <div className="fixed bottom-0 left-0 right-0 z-30 flex md:hidden gap-2 border-t border-stone-200 bg-white px-4 py-3">
        <button
          type="button"
          onClick={() => setShowPreview(true)}
          className="flex flex-1 items-center justify-center gap-2 bg-[#0E4D4F] py-2.5 text-sm font-medium text-white"
        >
          <Eye className="h-4 w-4" /> Preview invitation
        </button>
        <button
          type="button"
          onClick={handleOpenPhonePreview}
          className="flex items-center justify-center gap-1.5 border border-[#0E4D4F]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-xs font-semibold text-[#0E4D4F]"
        >
          <Smartphone className="h-4 w-4" /> QR
        </button>
      </div>

      {/* Preview on my phone QR modal */}
      {phoneModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-2xl space-y-4">
            <button
              type="button"
              onClick={() => setPhoneModalOpen(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="font-heading text-xl font-bold text-[#0E4D4F]">Preview on your phone</h3>
            <p className="text-xs text-stone-500">
              Scan this QR code with your phone camera or open the draft link to test WhatsApp mobile layout &amp; tap interactions.
            </p>
            <div className="flex justify-center">
              {loadingToken ? (
                <div className="flex h-40 w-40 items-center justify-center rounded-lg border border-stone-200">
                  <Loader2 className="h-6 w-6 animate-spin text-[#0E4D4F]" />
                </div>
              ) : (
                <QrCodeSvg value={phonePreviewUrl} size={172} />
              )}
            </div>
            <div className="rounded border border-stone-200 bg-[#FAF7F2] px-3 py-2 text-[11px] text-stone-600 break-all">
              {phonePreviewUrl}
            </div>
            <div className="flex justify-center gap-2">
              <CopyBtn text={phonePreviewUrl} />
              <a
                href={phonePreviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-sm bg-[#0E4D4F] px-3.5 py-1.5 text-xs font-medium text-white hover:opacity-90"
              >
                <Eye className="h-3.5 w-3.5" /> Open draft
              </a>
            </div>
          </div>
        </div>
      )}

      {showPreview && (
        <PreviewOverlay onClose={() => setShowPreview(false)}>{preview}</PreviewOverlay>
      )}
    </div>
  );
}

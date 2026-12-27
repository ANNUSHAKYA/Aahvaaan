'use client';

import React, { useState } from 'react';
import { Sparkles, CheckCircle2, Loader2, X, MessageCircle } from 'lucide-react';
import siteConfig, { getWhatsAppUrl } from '@/lib/siteConfig';

export default function DoneForYouSetupModal({
  invitationId = null,
  defaultCoupleNames = '',
  defaultWeddingDate = '',
  defaultCity = '',
  triggerClassName = '',
  triggerLabel = `Request done-for-you setup (${siteConfig.addons.doneForYouSetup.priceDisplay})`,
}) {
  const [open, setOpen] = useState(false);
  const [coupleNames, setCoupleNames] = useState(defaultCoupleNames);
  const [weddingDate, setWeddingDate] = useState(defaultWeddingDate);
  const [city, setCity] = useState(defaultCity);
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const setupInfo = siteConfig.addons.doneForYouSetup;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/setup-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invitationId,
          coupleNames,
          weddingDate,
          city,
          whatsappPhone,
          notes,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json?.error || 'Could not submit setup request.');
      } else {
        setSubmitted(true);
      }
    } catch {
      setError('Network error submitting request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setSubmitted(false);
          setError('');
          setOpen(true);
        }}
        className={
          triggerClassName ||
          'inline-flex items-center gap-2 rounded-sm border border-[#B69A70] bg-white px-4 py-2 text-xs font-semibold text-[#512D38] shadow-2xs transition hover:bg-[#FAF7F2]'
        }
      >
        <Sparkles className="h-3.5 w-3.5 text-[#B69A70]" />
        <span>{triggerLabel}</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-lg rounded-2xl border border-champagne bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-full p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-[#6B2D2D] border border-amber-200">
                {setupInfo.label} · {setupInfo.priceDisplay}
              </span>
              <h3 className="mt-2 font-heading text-2xl font-bold text-[#0E4D4F]">
                We&apos;ll build your draft for you
              </h3>
              <p className="mt-1 text-xs text-stone-500 leading-relaxed">
                {setupInfo.description}
              </p>
            </div>

            {submitted ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center space-y-3">
                <CheckCircle2 className="h-9 w-9 text-emerald-600 mx-auto" />
                <p className="font-semibold text-emerald-900">Setup request received!</p>
                <p className="text-xs text-emerald-700">
                  Our team will reach out on WhatsApp ({whatsappPhone}) to collect your PDF or wedding card photos and prepare your draft.
                </p>
                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  <a
                    href={getWhatsAppUrl(`Hi Aahvaaan! I just submitted a Done-for-You Setup request for ${coupleNames}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> Share files on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-full border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-800"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-stone-600">Couple names *</span>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={coupleNames}
                    onChange={(e) => setCoupleNames(e.target.value)}
                    placeholder="e.g. Ananya & Kabir"
                    className="rounded-sm border border-stone-300 px-3 py-2 text-sm focus:border-[#0E4D4F] focus:outline-none"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-stone-600">Wedding date</span>
                    <input
                      type="date"
                      value={weddingDate}
                      onChange={(e) => setWeddingDate(e.target.value)}
                      className="rounded-sm border border-stone-300 px-3 py-2 text-sm focus:border-[#0E4D4F] focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-stone-600">City</span>
                    <input
                      type="text"
                      maxLength={100}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Jaipur"
                      className="rounded-sm border border-stone-300 px-3 py-2 text-sm focus:border-[#0E4D4F] focus:outline-none"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-stone-600">Your WhatsApp number *</span>
                  <input
                    type="tel"
                    required
                    maxLength={25}
                    value={whatsappPhone}
                    onChange={(e) => setWhatsappPhone(e.target.value)}
                    placeholder="+91 98..."
                    className="rounded-sm border border-stone-300 px-3 py-2 text-sm focus:border-[#0E4D4F] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-stone-600">Details or special notes</span>
                  <textarea
                    rows={3}
                    maxLength={1200}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share ceremony schedule, family names, or link to an existing PDF/card..."
                    className="rounded-sm border border-stone-300 px-3 py-2 text-sm focus:border-[#0E4D4F] focus:outline-none resize-none"
                  />
                </label>

                {error && <p className="text-xs text-red-600">{error}</p>}

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-semibold text-[#0E4D4F]">
                    Fee: {setupInfo.priceDisplay} ({siteConfig.gstNote})
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0E4D4F] px-5 py-2.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Submit Request</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

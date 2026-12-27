'use client';

import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Navigation, Download } from 'lucide-react';

export interface TimelineCeremony {
  key?: string;
  id?: string;
  name: string;
  date?: string;
  time?: string;
  venue?: string;
  tagline?: string;
  note?: string;
  dressCode?: string;
  mapsUrl?: string;
  swatches?: string[];
}

interface LanternTimelineProps {
  ceremonies: TimelineCeremony[];
  accentColor?: string;
  primaryColor?: string;
  surfaceColor?: string;
  cardColor?: string;
  textColor?: string;
  onDownloadCalendar?: (ceremony: TimelineCeremony) => void;
  calendarLabel?: string;
  directionsLabel?: string;
  isHindi?: boolean;
}

/**
 * Horizontal brass-lantern ceremony timeline (replaces arched ceremony doorway cards).
 * Each ceremony sits beneath a CSS/SVG hanging lantern marker along an illuminated rail.
 */
export default function LanternTimeline({
  ceremonies,
  accentColor = '#D4AF37',
  primaryColor = '#5A0E24',
  surfaceColor = '#4A0B1D',
  cardColor = '#FFF8F0',
  textColor = '#3B1810',
  onDownloadCalendar,
  calendarLabel = 'Calendar',
  directionsLabel = 'Open in Maps',
  isHindi = false,
}: LanternTimelineProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  if (!ceremonies || ceremonies.length === 0) return null;

  const safeIdx = Math.min(activeIndex, ceremonies.length - 1);
  const current = ceremonies[safeIdx];

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Horizontal Gold Timeline Rail + Lantern Markers */}
      <div className="relative pb-4 overflow-x-auto no-scrollbar">
        <div className="relative min-w-max mx-auto flex items-start justify-center gap-6 sm:gap-10 px-4 pt-4">
          {/* Connecting golden chord */}
          <div
            className="pointer-events-none absolute left-8 right-8 top-6 h-[2px] opacity-65"
            style={{ background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)` }}
            aria-hidden="true"
          />

          {ceremonies.map((evt, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={evt.key || evt.id || `${evt.name}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-pressed={active}
                className="group relative flex flex-col items-center min-w-[104px] max-w-[140px] cursor-pointer focus:outline-none"
              >
                {/* Suspension cord dot */}
                <span
                  className="relative z-10 w-3 h-3 rounded-full border-2 transition-transform"
                  style={{
                    borderColor: accentColor,
                    backgroundColor: active ? accentColor : primaryColor,
                    transform: active ? 'scale(1.2)' : 'scale(1)',
                  }}
                />
                <span
                  className="w-px h-3 transition-colors"
                  style={{ backgroundColor: accentColor }}
                />

                {/* CSS/SVG Lantern Marker */}
                <div
                  className="relative flex items-center justify-center rounded-full p-2.5 transition-all duration-300"
                  style={{
                    backgroundColor: active ? `${accentColor}26` : 'rgba(255,255,255,0.06)',
                    boxShadow: active ? `0 0 24px ${accentColor}55` : 'none',
                    border: `1.5px solid ${active ? accentColor : `${accentColor}55`}`,
                  }}
                >
                  <svg viewBox="0 0 40 48" className="w-8 h-9" aria-hidden="true">
                    {/* Lantern dome */}
                    <path
                      d="M14 10 C14 5, 26 5, 26 10 Z"
                      fill={accentColor}
                    />
                    <circle cx="20" cy="4.5" r="2.2" fill="none" stroke={accentColor} strokeWidth="1.5" />
                    {/* Lantern glass body */}
                    <path
                      d="M11 11 H29 L26 35 H14 Z"
                      fill={active ? '#FFE9A3' : 'rgba(255,248,232,0.18)'}
                      stroke={accentColor}
                      strokeWidth="1.6"
                    />
                    {/* Warm inner flame when active */}
                    <path
                      d="M20 17 C22.8 21.5, 23 26.5, 20 29 C17 26.5, 17.2 21.5, 20 17 Z"
                      fill={active ? '#E8731A' : accentColor}
                      opacity={active ? 1 : 0.6}
                    />
                    {/* Lantern base & finial */}
                    <rect x="12" y="35" width="16" height="4" rx="1.5" fill={accentColor} />
                    <path d="M18 39 L20 45 L22 39 Z" fill={accentColor} />
                  </svg>
                </div>

                {/* Marker label */}
                <span
                  className={`mt-2.5 text-sm font-bold tracking-wide text-center leading-tight transition-colors ${isHindi ? 'font-hindi' : ''}`}
                  style={{ color: active ? accentColor : '#FAF5E8' }}
                >
                  {evt.name}
                </span>
                {evt.date && (
                  <span className="mt-0.5 text-[11px] opacity-80 text-[#FAF5E8] text-center">
                    {evt.date}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Ceremony Spotlight Detail Panel (Clean Rectangular Card) */}
      <div
        className="mt-6 rounded-2xl border-2 p-6 sm:p-8 shadow-2xl transition-all"
        style={{
          backgroundColor: cardColor,
          borderColor: accentColor,
          color: textColor,
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4" style={{ borderColor: `${accentColor}40` }}>
          <div>
            <span
              className="text-[11px] font-bold uppercase tracking-[0.2em] block mb-1"
              style={{ color: primaryColor }}
            >
              Ceremony {String(safeIdx + 1).padStart(2, '0')} of {String(ceremonies.length).padStart(2, '0')}
            </span>
            <h3
              className={`text-2xl sm:text-3xl font-bold ${isHindi ? 'font-hindi' : ''}`}
              style={{ color: primaryColor }}
            >
              {current.name}
            </h3>
            {current.tagline && (
              <p className="mt-1 text-sm italic opacity-80">{current.tagline}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onDownloadCalendar && (
              <button
                type="button"
                onClick={() => onDownloadCalendar(current)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition hover:opacity-85 cursor-pointer"
                style={{
                  borderColor: primaryColor,
                  color: primaryColor,
                  backgroundColor: 'transparent',
                }}
              >
                <Download size={13} />
                <span>{calendarLabel}</span>
              </button>
            )}
            {current.mapsUrl && (
              <a
                href={current.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition hover:brightness-110"
                style={{
                  backgroundColor: surfaceColor,
                  color: '#FAF7F2',
                }}
              >
                <Navigation size={13} />
                <span>{directionsLabel}</span>
              </a>
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          {current.date && (
            <div className="flex items-start gap-2.5">
              <Calendar size={16} className="mt-0.5 shrink-0" style={{ color: primaryColor }} />
              <div>
                <span className="block text-[11px] uppercase tracking-wider font-bold opacity-60">Date</span>
                <span className="font-semibold">{current.date}</span>
              </div>
            </div>
          )}
          {current.time && (
            <div className="flex items-start gap-2.5">
              <Clock size={16} className="mt-0.5 shrink-0" style={{ color: primaryColor }} />
              <div>
                <span className="block text-[11px] uppercase tracking-wider font-bold opacity-60">Time</span>
                <span className="font-semibold">{current.time}</span>
              </div>
            </div>
          )}
          {current.venue && (
            <div className="flex items-start gap-2.5">
              <MapPin size={16} className="mt-0.5 shrink-0" style={{ color: primaryColor }} />
              <div>
                <span className="block text-[11px] uppercase tracking-wider font-bold opacity-60">Venue</span>
                <span className="font-semibold">{current.venue}</span>
              </div>
            </div>
          )}
        </div>

        {(current.dressCode || current.note) && (
          <div className="mt-4 pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm" style={{ borderColor: `${accentColor}30` }}>
            {current.dressCode && (
              <div className="flex items-center gap-2">
                {current.swatches && current.swatches.length > 0 && (
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    {current.swatches.slice(0, 3).map((hex, si) => (
                      <span key={si} className="w-3.5 h-3.5 rounded-full border border-black/15" style={{ backgroundColor: hex }} />
                    ))}
                  </span>
                )}
                <span>
                  <strong className="uppercase tracking-wider text-[11px] opacity-70 mr-1.5">Attire:</strong>
                  {current.dressCode}
                </span>
              </div>
            )}
            {current.note && <p className="opacity-85 max-w-xl">{current.note}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

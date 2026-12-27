'use client';

import React from 'react';

interface JharokhaFrameProps {
  title?: string;
  subtitle?: string;
  accentColor?: string;
  primaryColor?: string;
  surfaceColor?: string;
  textColor?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Framed rectangular card suspended by slender metallic chains from an
 * architectural SVG jharokha window arch (replaces traditional rolled scrolls).
 */
export default function JharokhaFrame({
  title,
  subtitle,
  accentColor = '#D4AF37',
  primaryColor = '#5A0E24',
  surfaceColor = '#FFF8F0',
  textColor = '#3B1810',
  className = '',
  children,
}: JharokhaFrameProps) {
  return (
    <div className={`relative mx-auto w-full max-w-2xl ${className}`}>
      {/* Carved SVG Jharokha Window Pediment */}
      <div className="relative mx-auto flex flex-col items-center">
        <svg
          viewBox="0 0 360 72"
          className="w-64 sm:w-80 h-auto drop-shadow-sm"
          aria-hidden="true"
        >
          {/* Outer cusped balcony pediment */}
          <path
            d="M12 68 C22 44, 52 44, 68 32 C84 20, 118 24, 146 14 C162 8, 174 4, 180 2 C186 4, 198 8, 214 14 C242 24, 276 20, 292 32 C308 44, 338 44, 348 68 Z"
            fill={primaryColor}
            stroke={accentColor}
            strokeWidth="2.5"
          />
          {/* Inner lattice arch cutout */}
          <path
            d="M64 62 C78 44, 108 44, 134 32 C154 22, 170 20, 180 15 C190 20, 206 22, 226 32 C252 44, 282 44, 296 62 Z"
            fill="none"
            stroke={accentColor}
            strokeWidth="1.4"
            strokeDasharray="3 3"
          />
          {/* Kalash finial */}
          <circle cx="180" cy="8" r="4" fill={accentColor} />
          {/* Sill bar */}
          <rect x="6" y="63" width="348" height="7" rx="3.5" fill={accentColor} />
        </svg>

        {/* Hanging chains / silk cords */}
        <div className="flex w-52 sm:w-64 justify-between px-4 -mt-1">
          <div className="flex flex-col items-center">
            <span className="block w-2 h-2 rounded-full border" style={{ borderColor: accentColor, backgroundColor: primaryColor }} />
            <span className="block w-0.5 h-6 sm:h-7" style={{ backgroundColor: accentColor }} />
            <span className="block w-2 h-2 rotate-45" style={{ backgroundColor: accentColor }} />
          </div>
          <div className="flex flex-col items-center">
            <span className="block w-2 h-2 rounded-full border" style={{ borderColor: accentColor, backgroundColor: primaryColor }} />
            <span className="block w-0.5 h-6 sm:h-7" style={{ backgroundColor: accentColor }} />
            <span className="block w-2 h-2 rotate-45" style={{ backgroundColor: accentColor }} />
          </div>
        </div>
      </div>

      {/* Suspended Rectangular Framed Blessing Card */}
      <div
        className="relative -mt-1 rounded-2xl border-2 px-6 py-7 sm:px-9 sm:py-9 shadow-[0_18px_42px_rgba(0,0,0,0.16)]"
        style={{
          backgroundColor: surfaceColor,
          borderColor: accentColor,
          color: textColor,
        }}
      >
        {/* Inner inset border frame */}
        <div
          className="pointer-events-none absolute inset-2.5 rounded-xl border opacity-45"
          style={{ borderColor: primaryColor }}
          aria-hidden="true"
        />

        {(title || subtitle) && (
          <div className="relative z-10 text-center mb-5 pb-3 border-b" style={{ borderColor: `${accentColor}45` }}>
            {subtitle && (
              <span
                className="block text-[11px] font-bold uppercase tracking-[0.22em] mb-1"
                style={{ color: primaryColor }}
              >
                {subtitle}
              </span>
            )}
            {title && (
              <h3 className="text-xl sm:text-2xl font-bold tracking-wide" style={{ color: primaryColor }}>
                {title}
              </h3>
            )}
          </div>
        )}

        <div className="relative z-10 text-center">{children}</div>
      </div>
    </div>
  );
}

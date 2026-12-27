'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export default function QrCodeSvg({
  value,
  size = 160,
  className = '',
}: {
  value: string;
  size?: number;
  className?: string;
}) {
  const [svgMarkup, setSvgMarkup] = useState<string>('');

  useEffect(() => {
    let active = true;
    if (!value) {
      setSvgMarkup('');
      return undefined;
    }
    QRCode.toString(value, {
      type: 'svg',
      width: size,
      margin: 2,
      color: {
        dark: '#0E4D4F',
        light: '#FFFFFF',
      },
    })
      .then((svg) => {
        if (active) setSvgMarkup(svg);
      })
      .catch(() => {
        if (active) setSvgMarkup('');
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!svgMarkup) {
    return (
      <div
        className={`flex items-center justify-center rounded-lg border border-stone-200 bg-stone-50 text-xs text-stone-400 ${className}`}
        style={{ width: size, height: size }}
      >
        Generating QR…
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden rounded-lg border border-stone-200 bg-white p-1 ${className}`}
      style={{ width: size, height: size }}
      aria-label="QR code to preview on phone"
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  );
}

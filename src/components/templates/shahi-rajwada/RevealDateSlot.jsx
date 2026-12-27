'use client';

import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { Calendar, Sparkles } from 'lucide-react';

const DUMMY_DAYS = ['05', '12', '18', '21', '09', '15', '24', '11', '01'];
const DUMMY_MONTHS = ['JAN', 'NOV', 'DEC', 'MAY', 'OCT', 'MAR', 'AUG', 'JUL'];
const DUMMY_YEARS = ['2026', '2028', '2025', '2029', '2026', '2028'];

export default function RevealDateSlot({
  weddingDate = '2027-02-27',
  onRevealed,
}) {
  const [isRevealed, setIsRevealed] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);

  const dayColRef = useRef(null);
  const monthColRef = useRef(null);
  const yearColRef = useRef(null);

  // Parse wedding date
  const parsedDate = new Date(weddingDate);
  const isValid = !isNaN(parsedDate.getTime());

  const targetDay = isValid
    ? String(parsedDate.getDate()).padStart(2, '0')
    : '27';
  const targetMonth = isValid
    ? parsedDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
    : 'FEB';
  const targetYear = isValid ? String(parsedDate.getFullYear()) : '2027';

  // Build slot sequences ending on targets
  const daySequence = [...DUMMY_DAYS, targetDay];
  const monthSequence = [...DUMMY_MONTHS, targetMonth];
  const yearSequence = [...DUMMY_YEARS, targetYear];

  const ITEM_HEIGHT = 80; // 5rem = 80px

  const handleSpin = () => {
    if (isSpinning || isRevealed) return;
    setIsSpinning(true);

    const dayTargetY = -(daySequence.length - 1) * ITEM_HEIGHT;
    const monthTargetY = -(monthSequence.length - 1) * ITEM_HEIGHT;
    const yearTargetY = -(yearSequence.length - 1) * ITEM_HEIGHT;

    const tl = gsap.timeline({
      onComplete: () => {
        setIsRevealed(true);
        setIsSpinning(false);
        if (onRevealed) onRevealed();
      },
    });

    tl.to(dayColRef.current, {
      y: dayTargetY,
      duration: 1.2,
      ease: 'back.out(1.2)',
    });

    tl.to(
      monthColRef.current,
      {
        y: monthTargetY,
        duration: 1.6,
        ease: 'back.out(1.2)',
      },
      '-=0.9'
    );

    tl.to(
      yearColRef.current,
      {
        y: yearTargetY,
        duration: 2.0,
        ease: 'back.out(1.2)',
      },
      '-=1.2'
    );
  };

  return (
    <div className="relative my-10 mx-auto max-w-md w-full px-4 text-center">
      {/* ─── SECTION HEADING ─── */}
      <div className="flex items-center justify-center gap-3 mb-2">
        <span className="text-xl text-[#D4AF37]">🐘</span>
        <h3 className="font-serif text-2xl font-bold text-[#5A0E24] tracking-wide">
          Save the Auspicious Date
        </h3>
        <span className="text-xl text-[#D4AF37]">🐘</span>
      </div>
      <p className="font-serif italic text-xs text-[#3B1810]/70 mb-6">
        Under golden arches and Vedic stars, the date is sealed
      </p>

      {/* ─── 3 ARCHED SLOT SPINNER WINDOWS ─── */}
      <div className="relative p-5 rounded-3xl bg-[#FAF1E5] border-2 border-[#D4AF37] shadow-[0_15px_35px_rgba(90,14,36,0.15)] flex justify-center items-center gap-3 sm:gap-4">
        {/* Subtle decorative gold corners */}
        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#D4AF37]" />
        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#D4AF37]" />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#D4AF37]" />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#D4AF37]" />

        {/* 1. DATE ARCH */}
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase mb-1">
            Day
          </span>
          <div className="w-20 sm:w-24 h-20 rounded-t-full rounded-b-2xl bg-[#5A0E24] border-2 border-[#D4AF37] overflow-hidden shadow-inner relative">
            <div ref={dayColRef} className="w-full">
              {daySequence.map((d, i) => (
                <div
                  key={i}
                  className="w-full h-20 flex items-center justify-center font-serif text-2xl sm:text-3xl font-bold text-[#D4AF37] drop-shadow-sm select-none"
                >
                  {d}
                </div>
              ))}
            </div>
            {/* Gloss reflection */}
            <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
          </div>
        </div>

        {/* 2. MONTH ARCH */}
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase mb-1">
            Month
          </span>
          <div className="w-20 sm:w-24 h-20 rounded-t-full rounded-b-2xl bg-[#5A0E24] border-2 border-[#D4AF37] overflow-hidden shadow-inner relative">
            <div ref={monthColRef} className="w-full">
              {monthSequence.map((m, i) => (
                <div
                  key={i}
                  className="w-full h-20 flex items-center justify-center font-serif text-xl sm:text-2xl font-bold text-[#D4AF37] drop-shadow-sm select-none"
                >
                  {m}
                </div>
              ))}
            </div>
            <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
          </div>
        </div>

        {/* 3. YEAR ARCH */}
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase mb-1">
            Year
          </span>
          <div className="w-20 sm:w-24 h-20 rounded-t-full rounded-b-2xl bg-[#5A0E24] border-2 border-[#D4AF37] overflow-hidden shadow-inner relative">
            <div ref={yearColRef} className="w-full">
              {yearSequence.map((y, i) => (
                <div
                  key={i}
                  className="w-full h-20 flex items-center justify-center font-serif text-xl sm:text-2xl font-bold text-[#D4AF37] drop-shadow-sm select-none"
                >
                  {y}
                </div>
              ))}
            </div>
            <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
          </div>
        </div>
      </div>

      {/* ─── ACTION BUTTON ─── */}
      <div className="mt-5">
        {!isRevealed ? (
          <button
            type="button"
            onClick={handleSpin}
            disabled={isSpinning}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#5A0E24] text-[#F7EEDB] border border-[#D4AF37] text-xs font-semibold uppercase tracking-[0.18em] shadow-md hover:bg-[#721530] active:scale-95 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#D4AF37] animate-spin" />
            <span>{isSpinning ? 'Spinning Date...' : 'Reveal the Date'}</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#5A0E24]/10 border border-[#D4AF37] text-[#5A0E24] text-xs font-semibold tracking-wide">
            <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Mark Your Calendar for Our Sacred Vows</span>
          </div>
        )}
      </div>
    </div>
  );
}

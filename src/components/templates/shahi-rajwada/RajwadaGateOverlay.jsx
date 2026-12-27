'use client';

import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { Sparkles } from 'lucide-react';

export default function RajwadaGateOverlay({
  onOpen,
  brideName = 'Divya',
  groomName = 'Kaushik',
  doorLeft = '/templates/shahi-rajwada/door-left.webp',
  doorRight = '/templates/shahi-rajwada/door-right.webp',
}) {
  const containerRef = useRef(null);
  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);
  const cardRef = useRef(null);
  const [isOpened, setIsOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);

  useEffect(() => {
    // Lock body scroll initially until doors open
    if (!isOpened) {
      document.body.style.overflow = 'hidden';
    }
    const handleSkip = () => {
      document.body.style.overflow = 'auto';
      setIsOpened(true);
      if (onOpen) onOpen();
    };
    window.addEventListener('aahvaaan:skip-intro', handleSkip);
    return () => {
      window.removeEventListener('aahvaaan:skip-intro', handleSkip);
      document.body.style.overflow = 'auto';
    };
  }, [isOpened, onOpen]);

  const handleOpen = () => {
    if (isOpening || isOpened) return;
    setIsOpening(true);

    const tl = gsap.timeline({
      onComplete: () => {
        setIsOpened(true);
        document.body.style.overflow = 'auto';
        if (onOpen) onOpen();
      },
    });

    // 1. Fade and scale down center card
    tl.to(cardRef.current, {
      opacity: 0,
      scale: 0.9,
      duration: 0.45,
      ease: 'power2.in',
    });

    // 2. Slide doors outward
    tl.to(
      leftDoorRef.current,
      {
        xPercent: -100,
        duration: 1.4,
        ease: 'power3.inOut',
      },
      '-=0.1'
    );

    tl.to(
      rightDoorRef.current,
      {
        xPercent: 100,
        duration: 1.4,
        ease: 'power3.inOut',
      },
      '<'
    );

    // 3. Fade out overlay wrapper
    tl.to(
      containerRef.current,
      {
        opacity: 0,
        duration: 0.4,
        ease: 'power1.out',
      },
      '-=0.3'
    );
  };

  if (isOpened) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 overflow-hidden bg-black select-none"
      style={{ touchAction: 'none' }}
    >
      {/* ─── LEFT DOOR (50vw) ─── */}
      <div
        ref={leftDoorRef}
        className="absolute top-0 left-0 w-1/2 h-full z-10 shadow-[10px_0_30px_rgba(0,0,0,0.8)] overflow-hidden"
      >
        <Image
          src={doorLeft}
          alt="Palace Gate Left"
          fill
          priority
          sizes="50vw"
          className="object-cover object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/60 pointer-events-none" />
      </div>

      {/* ─── RIGHT DOOR (50vw) ─── */}
      <div
        ref={rightDoorRef}
        className="absolute top-0 right-0 w-1/2 h-full z-10 shadow-[-10px_0_30px_rgba(0,0,0,0.8)] overflow-hidden"
      >
        <Image
          src={doorRight}
          alt="Palace Gate Right"
          fill
          priority
          sizes="50vw"
          className="object-cover object-left"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-black/40 via-transparent to-black/60 pointer-events-none" />
      </div>

      {/* ─── CENTER PARCHMENT CARD & TAP TO OPEN ─── */}
      <div
        ref={cardRef}
        className="absolute inset-0 z-20 flex items-center justify-center p-4 pointer-events-auto"
      >
        <div className="relative max-w-sm w-full mx-auto rounded-3xl bg-[#F7EEDB] border-2 border-[#D4AF37] p-6 text-center shadow-[0_20px_50px_rgba(0,0,0,0.7)] text-[#3B1810]">
          {/* Ornate Gold Trim Corner Accents */}
          <div className="absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 border-[#D4AF37]" />
          <div className="absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-[#D4AF37]" />
          <div className="absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 border-[#D4AF37]" />
          <div className="absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-[#D4AF37]" />

          {/* Ganesha Motif */}
          <div className="flex flex-col items-center mb-3">
            <span className="text-2xl font-serif text-[#D4AF37] tracking-wider mb-1">
              卐
            </span>
            <p className="font-serif text-sm tracking-widest text-[#5A0E24] font-semibold">
              ॥ श्री गणेशाय नमः ॥
            </p>
          </div>

          <p className="font-serif italic text-xs text-[#3B1810]/70 mb-3 tracking-wide">
            With the divine blessings of our ancestors
          </p>

          <h2 className="font-serif text-2xl font-bold text-[#5A0E24] tracking-wide mb-1">
            {brideName} & {groomName}
          </h2>

          <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF37] font-semibold mb-6">
            Royal Wedding Invitation
          </p>

          {/* Pulsating Tap to Open Button */}
          <button
            type="button"
            onClick={handleOpen}
            disabled={isOpening}
            className="group relative inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#5A0E24] text-[#F7EEDB] border border-[#D4AF37] text-xs font-semibold uppercase tracking-[0.18em] shadow-[0_8px_25px_rgba(90,14,36,0.5)] hover:bg-[#6e132e] active:scale-95 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#D4AF37] animate-pulse" />
            <span>Tap to Open Gates</span>
            <div className="absolute -inset-1 rounded-full border border-[#D4AF37]/50 animate-ping opacity-30 pointer-events-none" />
          </button>

          <p className="text-[10px] text-[#3B1810]/60 mt-3 tracking-wider">
            द्वार खोलें • Touch to enter
          </p>
        </div>
      </div>
    </div>
  );
}

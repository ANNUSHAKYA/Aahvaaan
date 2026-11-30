'use client';

import React, { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export default function UnrollingScroll({
  title = 'Royal Invitation',
  subtitle = '',
  children,
  className = '',
  rollerColor = '#D4AF37',
  scrollBg = '#5A0E24',
  textColor = '#F7EEDB',
}) {
  const containerRef = useRef(null);
  const contentRef = useRef(null);
  const [isUnrolled, setIsUnrolled] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    const content = contentRef.current;
    if (!el || !content) return;

    // Check prefers-reduced-motion
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setIsUnrolled(true);
      gsap.set(content, { height: 'auto', opacity: 1 });
      return;
    }

    // Set initial state
    gsap.set(content, { height: 0, opacity: 0 });

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 75%',
        once: true,
        onEnter: () => {
          setIsUnrolled(true);
          gsap.to(content, {
            height: 'auto',
            opacity: 1,
            duration: 1.2,
            ease: 'power2.out',
          });
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className={`relative my-8 mx-auto max-w-md w-full px-4 ${className}`}>
      {/* ─── TOP ROLLER BAR (z-10) ─── */}
      <div className="relative z-10 flex items-center justify-between h-7 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFF3CC] to-[#D4AF37] shadow-[0_4px_12px_rgba(0,0,0,0.4)] border border-[#AA820A] px-2">
        {/* Left Ornate Finial Knob */}
        <div className="w-5 h-5 rounded-full bg-[#5A0E24] border-2 border-[#D4AF37] flex items-center justify-center shadow-inner">
          <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
        </div>

        {/* Center Roller Accent */}
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rotate-45 bg-[#5A0E24]" />
          <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-[#5A0E24]">
            {title}
          </span>
          <span className="w-2 h-2 rotate-45 bg-[#5A0E24]" />
        </div>

        {/* Right Ornate Finial Knob */}
        <div className="w-5 h-5 rounded-full bg-[#5A0E24] border-2 border-[#D4AF37] flex items-center justify-center shadow-inner">
          <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
        </div>
      </div>

      {/* ─── MIDDLE UNFURLING PARCHMENT CONTAINER ─── */}
      <div
        ref={contentRef}
        className="overflow-hidden mx-3 shadow-[0_15px_30px_rgba(0,0,0,0.35)] transition-shadow duration-500"
        style={{
          backgroundColor: scrollBg,
          color: textColor,
          backgroundImage:
            'radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.15) 0%, transparent 70%)',
        }}
      >
        <div className="p-6 md:p-8 border-x-2 border-[#D4AF37]/50 text-center relative">
          {/* Subtle Jaali Texture / Corner Borders */}
          <div className="absolute top-2 left-2 w-4 h-4 border-t border-l border-[#D4AF37]/60" />
          <div className="absolute top-2 right-2 w-4 h-4 border-t border-r border-[#D4AF37]/60" />
          <div className="absolute bottom-2 left-2 w-4 h-4 border-b border-l border-[#D4AF37]/60" />
          <div className="absolute bottom-2 right-2 w-4 h-4 border-b border-r border-[#D4AF37]/60" />

          {subtitle && (
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF37] mb-3 font-semibold">
              {subtitle}
            </p>
          )}

          <div className="font-serif leading-relaxed text-sm md:text-base space-y-2">
            {children}
          </div>
        </div>
      </div>

      {/* ─── BOTTOM ROLLER BAR (z-10) ─── */}
      <div className="relative z-10 flex items-center justify-between h-7 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFF3CC] to-[#D4AF37] shadow-[0_4px_12px_rgba(0,0,0,0.4)] border border-[#AA820A] px-2 -mt-1">
        <div className="w-5 h-5 rounded-full bg-[#5A0E24] border-2 border-[#D4AF37] flex items-center justify-center shadow-inner">
          <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
        </div>
        <div className="h-0.5 w-16 bg-[#5A0E24]/30 rounded-full" />
        <div className="w-5 h-5 rounded-full bg-[#5A0E24] border-2 border-[#D4AF37] flex items-center justify-center shadow-inner">
          <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
        </div>
      </div>
    </div>
  );
}

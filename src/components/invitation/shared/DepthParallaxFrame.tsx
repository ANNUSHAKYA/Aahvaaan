'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface DepthParallaxFrameProps {
  children: React.ReactNode;
  className?: string;
  enableTilt?: boolean;
  revealDelay?: number;
  sheenColor?: string;
}

/**
 * Shared Round 2 (GSAP ScrollTrigger reveal) + Round 3 (subtle 3D perspective tilt & gold sheen)
 * wrapper usable across every uploaded & future invitation template.
 */
export default function DepthParallaxFrame({
  children,
  className = '',
  enableTilt = true,
  revealDelay = 0,
  sheenColor = 'rgba(212, 175, 55, 0.14)',
}: DepthParallaxFrameProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !rootRef.current) return;
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        rootRef.current,
        { y: 24, scale: 0.985, opacity: 0.88 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.8,
          delay: revealDelay,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top 88%',
            once: true,
          },
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, [revealDelay]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enableTilt || e.pointerType !== 'mouse' || !rootRef.current) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const rect = rootRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    rootRef.current.style.transform = `perspective(1200px) rotateX(${(-py * 3.2).toFixed(2)}deg) rotateY(${(px * 3.2).toFixed(2)}deg)`;
    if (sheenRef.current) {
      const gx = ((px + 0.5) * 100).toFixed(1);
      const gy = ((py + 0.5) * 100).toFixed(1);
      sheenRef.current.style.opacity = '1';
      sheenRef.current.style.background = `radial-gradient(circle at ${gx}% ${gy}%, ${sheenColor}, transparent 60%)`;
    }
  };

  const handlePointerLeave = () => {
    if (!rootRef.current) return;
    rootRef.current.style.transform = '';
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={rootRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative transition-transform duration-300 ease-out will-change-transform ${className}`}
    >
      {children}
      {enableTilt && (
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] opacity-0 transition-opacity duration-300"
        />
      )}
    </div>
  );
}

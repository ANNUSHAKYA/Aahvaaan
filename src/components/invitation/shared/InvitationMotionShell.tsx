'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Compass, X, FastForward, Info, MapPin, Calendar } from 'lucide-react';
import { DEFAULT_TEMPLATE_MOTION, type TemplateTheme } from '@/lib/templates';
import { InviteLanguageProvider, useInviteLanguage } from './InviteLanguageContext';

gsap.registerPlugin(ScrollTrigger);

export interface InvitationSummary {
  coupleName?: string;
  dateLabel?: string;
  venueLabel?: string;
  eventsCount?: number;
  mapsUrl?: string;
}

interface InvitationMotionShellProps {
  theme: TemplateTheme;
  isPreview?: boolean;
  showLangToggle?: boolean;
  isDemoBanner?: boolean;
  summary?: InvitationSummary;
  children: React.ReactNode;
}

function GuestControlsBar({
  theme,
  fontScale,
  onScaleChange,
}: {
  theme: TemplateTheme;
  fontScale: number;
  onScaleChange: (next: number) => void;
}) {
  const { lang, setLang } = useInviteLanguage();
  return (
    <div
      role="group"
      aria-label="Guest accessibility and language controls"
      className="fixed top-3.5 right-3.5 z-50 inline-flex items-center gap-1 rounded-full border p-0.5 shadow-lg backdrop-blur-md"
      style={{
        backgroundColor: `${theme.colors.textDark}EE`,
        borderColor: `${theme.colors.accent}99`,
      }}
    >
      {/* Text size A- / A+ */}
      <div className="inline-flex items-center border-r pr-1 mr-0.5" style={{ borderColor: `${theme.colors.accent}44` }}>
        <button
          type="button"
          onClick={() => onScaleChange(Math.max(0.9, Number((fontScale - 0.1).toFixed(1))))}
          aria-label="Decrease text size"
          disabled={fontScale <= 0.9}
          className="min-h-8 rounded-full px-2 py-1 text-[11px] font-bold text-[#FAF5E8] hover:bg-white/15 disabled:opacity-40 transition"
        >
          A-
        </button>
        <button
          type="button"
          onClick={() => onScaleChange(Math.min(1.3, Number((fontScale + 0.1).toFixed(1))))}
          aria-label="Increase text size"
          disabled={fontScale >= 1.3}
          className="min-h-8 rounded-full px-2 py-1 text-[11px] font-bold text-[#FAF5E8] hover:bg-white/15 disabled:opacity-40 transition"
        >
          A+
        </button>
      </div>

      {/* Hindi | English toggle */}
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className="min-h-8 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wider transition"
        style={{
          backgroundColor: lang === 'en' ? theme.colors.accent : 'transparent',
          color: lang === 'en' ? theme.colors.textDark : '#FAF5E8',
        }}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('hi')}
        aria-pressed={lang === 'hi'}
        className="min-h-8 rounded-full px-2.5 py-1 text-[11px] font-hindi font-semibold transition"
        style={{
          backgroundColor: lang === 'hi' ? theme.colors.accent : 'transparent',
          color: lang === 'hi' ? theme.colors.textDark : '#FAF5E8',
        }}
      >
        हिं
      </button>
    </div>
  );
}

/**
 * Unified 3-Layer Workflow Shell applied automatically across every uploaded & future template:
 * 1. Weighted continuous smooth scrolling (Lenis synced to GSAP ticker + ScrollTrigger)
 * 2. Scroll progress gold/primary indicator ribbon
 * 3. Ambient GPU-friendly metallic shimmer dust layer + quick-jump chapter navigator
 * Respects prefers-reduced-motion cleanly.
 */
export default function InvitationMotionShell({
  theme,
  isPreview = false,
  showLangToggle = !isPreview,
  isDemoBanner = false,
  summary,
  children,
}: InvitationMotionShellProps) {
  return (
    <InviteLanguageProvider persist={!isPreview}>
      <InvitationMotionShellInner
        theme={theme}
        isPreview={isPreview}
        showLangToggle={showLangToggle}
        isDemoBanner={isDemoBanner}
        summary={summary}
      >
        {children}
      </InvitationMotionShellInner>
    </InviteLanguageProvider>
  );
}

function InvitationMotionShellInner({
  theme,
  isPreview = false,
  showLangToggle = true,
  isDemoBanner = false,
  summary,
  children,
}: InvitationMotionShellProps) {
  const { lang } = useInviteLanguage();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [glanceOpen, setGlanceOpen] = useState(false);
  const [introSkipped, setIntroSkipped] = useState(false);
  const [fontScale, setFontScale] = useState(1);
  const [activeChapter, setActiveChapter] = useState<string>(theme.chapters?.[0]?.id || '');

  useEffect(() => {
    if (isPreview || typeof window === 'undefined') return;
    try {
      const saved = parseFloat(window.localStorage.getItem('aahvaaan_font_scale') || '1');
      if (saved >= 0.9 && saved <= 1.3) setFontScale(saved);
    } catch {
      // ignore storage errors
    }
  }, [isPreview]);

  const handleScaleChange = useCallback(
    (next: number) => {
      setFontScale(next);
      if (!isPreview && typeof window !== 'undefined') {
        try {
          window.localStorage.setItem('aahvaaan_font_scale', String(next));
        } catch {
          // ignore
        }
      }
    },
    [isPreview]
  );

  const scrollToAny = useCallback(
    (ids: string[]) => {
      if (typeof document === 'undefined') return;
      if (!introSkipped) {
        window.dispatchEvent(new CustomEvent('aahvaaan:skip-intro'));
        setIntroSkipped(true);
      }
      setTimeout(() => {
        for (const id of ids) {
          const target = document.getElementById(id);
          if (target) {
            setNavOpen(false);
            setGlanceOpen(false);
            if (lenisRef.current) {
              lenisRef.current.scrollTo(target, { duration: 1.0 });
            } else {
              target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
            }
            return;
          }
        }
      }, introSkipped ? 0 : 90);
    },
    [introSkipped, reducedMotion]
  );

  const handleSkipIntro = useCallback(() => {
    window.dispatchEvent(new CustomEvent('aahvaaan:skip-intro'));
    setIntroSkipped(true);
    setTimeout(() => {
      scrollToAny(['mp-invite', 'gb-date', 'rajwada-ceremonies', 'section-events', 'rajwada-date', 'rajwada-rsvp']);
    }, 100);
  }, [scrollToAny]);

  const motionCfg = {
    ...DEFAULT_TEMPLATE_MOTION,
    ...(theme.motion || {}),
  };

  // Detect prefers-reduced-motion dynamically
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  // Round 2 Motion Engine: Lenis smooth scroll synced with GSAP ticker + progress bar
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleProgress = () => {
      if (!progressRef.current) return;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      progressRef.current.style.transform = `scaleX(${ratio})`;
    };

    window.addEventListener('scroll', handleProgress, { passive: true });
    handleProgress();

    // Only hijack full window scroll via Lenis on standalone live invitation pages (/i/[slug], /n/[slug])
    // and when reduced motion is disabled so dashboard/preview side-by-side panels stay independent.
    if (isPreview || reducedMotion || !motionCfg.smoothScroll) {
      ScrollTrigger.refresh();
      return () => {
        window.removeEventListener('scroll', handleProgress);
      };
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.0,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', () => {
      ScrollTrigger.update();
      handleProgress();
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      window.removeEventListener('scroll', handleProgress);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isPreview, reducedMotion, motionCfg.smoothScroll]);

  // Observe visible sections for active chapter highlight
  useEffect(() => {
    if (!theme.chapters?.length || typeof IntersectionObserver === 'undefined') return;
    const elements = theme.chapters
      .map((ch) => document.getElementById(ch.id))
      .filter(Boolean) as HTMLElement[];

    if (!elements.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveChapter(visible[0].target.id);
        }
      },
      { threshold: [0.2, 0.45] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [theme.chapters]);

  // Round 3 Atmosphere: Subtle metallic gold shimmer particle canvas
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      reducedMotion ||
      isPreview ||
      !motionCfg.ambientParticles ||
      !canvasRef.current
    ) {
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const tint = motionCfg.particleTint || theme.colors.accent || '#D4AF37';
    const count = window.innerWidth < 640 ? 12 : 22;
    const motes = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 0.9 + Math.random() * 1.9,
      vy: 0.14 + Math.random() * 0.28,
      vx: (Math.random() - 0.5) * 0.18,
      alpha: 0.18 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    let paused = document.hidden;

    const onVisibility = () => {
      paused = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const draw = (t: number) => {
      if (!paused) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (const m of motes) {
          m.y += m.vy;
          m.x += m.vx + Math.sin(t * 0.0008 + m.phase) * 0.12;
          if (m.y > window.innerHeight + 10) {
            m.y = -10;
            m.x = Math.random() * window.innerWidth;
          }
          if (m.x < -10) m.x = window.innerWidth + 10;
          if (m.x > window.innerWidth + 10) m.x = -10;

          const twinkle = 0.6 + 0.4 * Math.sin(t * 0.0018 + m.phase);
          ctx.globalAlpha = m.alpha * twinkle;
          ctx.fillStyle = tint;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reducedMotion, isPreview, motionCfg.ambientParticles, motionCfg.particleTint, theme.colors.accent]);

  const scrollToChapter = useCallback(
    (id: string) => {
      const target = document.getElementById(id);
      if (!target) return;
      setNavOpen(false);
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { duration: 1.1 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    },
    [reducedMotion]
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full"
      style={{ '--invite-font-scale': fontScale } as React.CSSProperties}
    >
      {/* Top Scroll Reading Progress Indicator (live invites) */}
      {!isPreview && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-black/15">
          <div
            ref={progressRef}
            className="h-full w-full origin-left transition-transform duration-75"
            style={{
              transform: 'scaleX(0)',
              background: `linear-gradient(90deg, ${theme.colors.accent}, #F5E5BC, ${theme.colors.accent})`,
            }}
          />
        </div>
      )}

      {/* Always-visible A-/A+ and EN | हिं Bar on /i, /n, and /demo */}
      {showLangToggle && (
        <GuestControlsBar
          theme={theme}
          fontScale={fontScale}
          onScaleChange={handleScaleChange}
        />
      )}

      {/* Top-Left Guest Ease Controls: Skip Intro + Details at a Glance Card */}
      {!isPreview && (
        <div className={`fixed ${isDemoBanner ? 'top-14' : 'top-3.5'} left-3.5 z-50 flex flex-col items-start gap-2`}>
          <div className="flex flex-wrap items-center gap-1.5">
            {!introSkipped && (
              <button
                type="button"
                onClick={handleSkipIntro}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wider text-[#FAF5E8] shadow-lg backdrop-blur-md transition hover:brightness-110"
                style={{
                  backgroundColor: `${theme.colors.textDark}EE`,
                  borderColor: `${theme.colors.accent}99`,
                }}
              >
                <FastForward size={12} style={{ color: theme.colors.accent }} />
                <span>{lang === 'hi' ? 'सीधे देखें' : 'Skip intro'}</span>
              </button>
            )}

            {summary && (
              <button
                type="button"
                onClick={() => setGlanceOpen((prev) => !prev)}
                aria-expanded={glanceOpen}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wider text-[#FAF5E8] shadow-lg backdrop-blur-md transition hover:brightness-110"
                style={{
                  backgroundColor: `${theme.colors.textDark}EE`,
                  borderColor: `${theme.colors.accent}99`,
                }}
              >
                <Info size={12} style={{ color: theme.colors.accent }} />
                <span>{lang === 'hi' ? 'मुख्य विवरण' : 'Details at a glance'}</span>
              </button>
            )}
          </div>

          {glanceOpen && summary && (
            <div
              role="region"
              aria-label="Details at a glance"
              className="w-72 sm:w-80 rounded-2xl border p-4 shadow-2xl backdrop-blur-md text-[#FAF5E8]"
              style={{
                backgroundColor: `${theme.colors.textDark}F5`,
                borderColor: `${theme.colors.accent}AA`,
              }}
            >
              <div className="flex items-start justify-between gap-2 pb-2 border-b border-white/10">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] font-bold block" style={{ color: theme.colors.accent }}>
                    {lang === 'hi' ? 'विवाह सारांश' : 'Details at a glance'}
                  </span>
                  {summary.coupleName && (
                    <p className="text-base font-bold text-white mt-0.5">{summary.coupleName}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setGlanceOpen(false)}
                  aria-label="Close summary"
                  className="p-1 text-white/60 hover:text-white"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="mt-2.5 space-y-1.5 text-xs text-white/90">
                {summary.dateLabel && (
                  <p className="flex items-center gap-2">
                    <Calendar size={13} style={{ color: theme.colors.accent }} />
                    <span>{summary.dateLabel}</span>
                  </p>
                )}
                {summary.venueLabel && (
                  <p className="flex items-start gap-2">
                    <MapPin size={13} className="mt-0.5 shrink-0" style={{ color: theme.colors.accent }} />
                    <span>{summary.venueLabel}</span>
                  </p>
                )}
                {typeof summary.eventsCount === 'number' && summary.eventsCount > 0 && (
                  <p className="text-[11px] text-white/75 pl-5">
                    {summary.eventsCount} {summary.eventsCount === 1 ? 'celebration' : 'celebrations'} scheduled
                  </p>
                )}
              </div>
              <div className="mt-3 pt-2.5 border-t border-white/10 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollToAny(['section-events', 'section-haldi-sangeet', 'mp-cers', 'gb-cers', 'rajwada-ceremonies'])}
                  className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#181414]"
                  style={{ backgroundColor: theme.colors.accent }}
                >
                  {lang === 'hi' ? 'समारोह' : 'Events'}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToAny(['section-rsvp', 'mp-rsvp', 'gb-rsvp', 'rajwada-rsvp'])}
                  className="rounded-full border px-2.5 py-1 text-[11px] font-semibold text-[#FAF5E8]"
                  style={{ borderColor: `${theme.colors.accent}88` }}
                >
                  RSVP
                </button>
                {summary.mapsUrl && (
                  <a
                    href={summary.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border px-2.5 py-1 text-[11px] font-semibold text-[#FAF5E8]"
                    style={{ borderColor: `${theme.colors.accent}88` }}
                  >
                    Maps
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Subtle Ambient Gold Particle Layer */}
      {!isPreview && !reducedMotion && motionCfg.ambientParticles && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 h-full w-full"
        />
      )}

      {!isPreview ? (
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
      ) : (
        children
      )}

      {/* Sticky Labelled Quick-Nav (Events, Venue, RSVP) + Chapters Drawer (Bottom-Right) */}
      {!isPreview && (
        <div data-invite-nav className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
          {navOpen && theme.chapters && theme.chapters.length > 0 && (
            <nav
              aria-label="Invitation Chapters"
              className="mb-1 flex flex-col gap-1 rounded-2xl border p-2 shadow-2xl backdrop-blur-md"
              style={{
                backgroundColor: `${theme.colors.textDark}EE`,
                borderColor: `${theme.colors.accent}88`,
              }}
            >
              {theme.chapters.filter((ch) => document.getElementById(ch.id)).map((ch) => {
                const isActive = activeChapter === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => scrollToChapter(ch.id)}
                    className="min-h-9 rounded-xl px-3.5 py-1.5 text-left text-xs font-semibold tracking-wider transition"
                    style={{
                      backgroundColor: isActive ? theme.colors.accent : 'transparent',
                      color: isActive ? theme.colors.textDark : '#FAF5E8',
                    }}
                  >
                    {lang === 'hi' && ch.labelHi ? ch.labelHi : ch.label}
                  </button>
                );
              })}
            </nav>
          )}

          <nav
            aria-label="Quick section navigation"
            className="inline-flex items-center gap-1 rounded-full border p-1 shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md"
            style={{
              backgroundColor: `${theme.colors.textDark}EE`,
              borderColor: `${theme.colors.accent}B0`,
              color: '#FAF5E8',
            }}
          >
            <button
              type="button"
              onClick={() => scrollToAny(['section-events', 'section-haldi-sangeet', 'mp-cers', 'gb-cers', 'rajwada-ceremonies'])}
              className="min-h-9 rounded-full px-3 py-1 text-xs font-semibold tracking-wide hover:bg-white/15 transition"
            >
              {lang === 'hi' ? 'समारोह' : 'Events'}
            </button>
            <button
              type="button"
              onClick={() => scrollToAny(['section-venue', 'mp-venue', 'gb-venue', 'rajwada-venue'])}
              className="min-h-9 rounded-full px-3 py-1 text-xs font-semibold tracking-wide hover:bg-white/15 transition"
            >
              {lang === 'hi' ? 'स्थान' : 'Venue'}
            </button>
            <button
              type="button"
              onClick={() => scrollToAny(['section-rsvp', 'mp-rsvp', 'gb-rsvp', 'rajwada-rsvp'])}
              className="min-h-9 rounded-full px-3 py-1 text-xs font-bold tracking-wide transition"
              style={{
                backgroundColor: theme.colors.accent,
                color: theme.colors.textDark,
              }}
            >
              RSVP
            </button>
            {theme.chapters && theme.chapters.length > 0 && (
              <button
                type="button"
                onClick={() => setNavOpen((prev) => !prev)}
                aria-label={navOpen ? 'Close chapters menu' : 'All sections'}
                className="min-h-9 rounded-full px-2 py-1 text-xs hover:bg-white/15 transition"
              >
                {navOpen ? (
                  <X size={14} style={{ color: theme.colors.accent }} />
                ) : (
                  <Compass size={14} style={{ color: theme.colors.accent }} />
                )}
              </button>
            )}
          </nav>
        </div>
      )}
    </div>
  );
}

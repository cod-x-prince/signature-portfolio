"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { founderProfile, siteConfig, type FounderExperience, type FounderService } from '@/content/site';
import { portfolioWork } from '@/content/work';
import { clientProofProfiles } from '@/content/results';
import { faqItems } from '@/content/faq';
import { getReducedMotionSnapshot } from '@/hooks/useReducedMotion';
import { normalizeWheelDeltaY } from '@/lib/scroll-utils';
import { buildGmailComposeUrl, buildMailtoUrl, copyTextToClipboard } from '@/lib/copy-email';
import { EmailCopyLink } from '@/components/shared/EmailCopyLink';
import { LiquidEditorialCta } from '@/components/shared/LiquidEditorialCta';
import { ShortfolioReelGrid } from './ShortfolioReelGrid';
import '@/components/navigation/EditorialLineNavigation.css';
import './shortfolio.css';

interface IntroPhraseEffect {
  phrase: string;
  effect: 'highlight' | 'underline';
  order: number;
  highlightColor?: string;
}

const INTRO_PHRASE_EFFECTS: readonly IntroPhraseEffect[] = [
  { phrase: 'Bangalore', effect: 'underline', order: 0 },
  { phrase: '1.5+ years', effect: 'highlight', order: 1, highlightColor: 'rgba(255, 196, 112, 0.38)' },
  { phrase: "I treat it like it's my own project", effect: 'highlight', order: 2, highlightColor: 'rgba(167, 219, 184, 0.42)' },
  { phrase: "You've got a business to run", effect: 'highlight', order: 3, highlightColor: 'rgba(162, 206, 245, 0.42)' },
  { phrase: 'so I take the post-production off your plate', effect: 'underline', order: 4 },
  { phrase: 'I can help with scripting too', effect: 'highlight', order: 5, highlightColor: 'rgba(211, 186, 245, 0.40)' },
  { phrase: "I'm reliable", effect: 'highlight', order: 6, highlightColor: 'rgba(248, 178, 172, 0.40)' },
  { phrase: "If something is going to be late, you'll hear it from me first.", effect: 'underline', order: 7 },
];

const INTRO_PHRASE_REGEX = new RegExp(
  `(${INTRO_PHRASE_EFFECTS.map((item) => item.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
  'g'
);

const INTRO_PHRASE_MAP = new Map<string, IntroPhraseEffect>(
  INTRO_PHRASE_EFFECTS.map((item) => [item.phrase, item])
);

function splitAnnotatedParagraph(text: string): Array<{ text: string; effect?: IntroPhraseEffect }> {
  return text.split(INTRO_PHRASE_REGEX).filter(Boolean).map((part) => ({
    text: part,
    effect: INTRO_PHRASE_MAP.get(part),
  }));
}

function resolveContactHref(id: 'book' | 'whatsapp' | 'email' | 'instagram'): string {
  switch (id) {
    case 'book':
      return siteConfig.bookingUrl;
    case 'whatsapp':
      return siteConfig.whatsappUrl;
    case 'email':
      return `mailto:${siteConfig.contactEmail}`;
    case 'instagram':
      return siteConfig.instagramUrl;
  }
}

const NAV_ITEMS = [
  { label: 'REELS', href: '#work', sectionId: 'work' },
  { label: 'PROOF', href: '#results', sectionId: 'results' },
  { label: 'FAQ', href: '#faq', sectionId: 'faq' },
  { label: 'CONNECT', href: '#contact', sectionId: 'contact' },
] as const;

const CONNECT_WORD = 'CONNECT';
const CONNECT_LETTERS = CONNECT_WORD.split('');

// Exact SmoothScrollProvider inertia constants
const WHEEL_MULTIPLIER = 0.86;
const DAMPING_RATE = 5.4;
const SETTLE_THRESHOLD_PX = 0.35;
const DEFAULT_SCROLL_DURATION_SEC = 1.2;

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function getMaxScrollY(): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0;
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function hasNestedScrollableContainer(target: EventTarget | null, deltaY: number): boolean {
  if (!(target instanceof HTMLElement)) return false;
  let el: HTMLElement | null = target;
  while (el && el !== document.body && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    if ((style.overflowY === 'auto' || style.overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 2) {
      const canDown = deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1;
      const canUp = deltaY < 0 && el.scrollTop > 1;
      if (canDown || canUp) return true;
    }
    el = el.parentElement;
  }
  return false;
}

interface HighlightHeadingProps {
  id: string;
  label: string;
  order?: number;
  surface?: 'light' | 'dark';
  className?: string;
}

const HighlightHeading: React.FC<HighlightHeadingProps> = ({
  id,
  label,
  order = 0,
  surface = 'light',
  className = 'mb-2.5',
}) => {
  const delayMs = 350 + order * 140;
  const isDark = surface === 'dark';

  return (
    <h2
      id={id}
      data-sf-hl=""
      className={`sf-hl-heading font-mono text-[11.5px] xl:text-[12.5px] tracking-[0.12em] uppercase font-normal ${isDark ? 'sf-hl-heading--dark' : ''} ${className}`}
      style={{ '--sf-hl-delay': `${delayMs}ms` } as React.CSSProperties}
    >
      <span className="sf-hl-heading__box">
        <span aria-hidden="true" className="sf-hl-heading__sweep" />
        <span className="sf-hl-heading__label">{label}</span>
      </span>
    </h2>
  );
};

export interface ShortfolioPageContentProps {
  /** True once Shortfolio is the active viewport experience (activates scroll inertia, highlights, and fixed nav). */
  active?: boolean;
}

export const ShortfolioPageContent: React.FC<ShortfolioPageContentProps> = ({ active = true }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const wordSlotRef = useRef<HTMLDivElement | null>(null);
  const wordProbeRef = useRef<HTMLSpanElement | null>(null);

  const [connectFontSizePx, setConnectFontSizePx] = useState<number | null>(null);
  const [activeSection, setActiveSection] = useState<string>('');
  const [glitchingId, setGlitchingId] = useState<string | null>(null);
  const glitchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [inquiryName, setInquiryName] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquiryStatus, setInquiryStatus] = useState<string | null>(null);
  const [inquiryFallback, setInquiryFallback] = useState<{ gmailUrl: string; mailtoUrl: string } | null>(null);

  const scrollToRef = useRef<(target: HTMLElement | number, durationSec?: number) => void>(() => {});

  // 1) Universal smooth-scroll inertia engine (mirrors SmoothScrollProvider.tsx, ignores OS reduced motion)
  useEffect(() => {
    if (!active || typeof window === 'undefined') return;

    const isReduced = getReducedMotionSnapshot();
    if (isReduced) {
      scrollToRef.current = (target) => {
        if (typeof target === 'number') {
          window.scrollTo({ top: target, behavior: 'auto' });
        } else {
          target.scrollIntoView({ behavior: 'auto' });
        }
      };
      return;
    }

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let lastAppliedY = window.scrollY;
    let rafId: number | null = null;
    let lastTime = 0;
    let programmatic: { startY: number; endY: number; elapsed: number; duration: number } | null = null;

    const cancelLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = 0;
    };

    const step = (now: number) => {
      rafId = null;
      const dt = lastTime ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 1 / 60;
      lastTime = now;

      const maxY = getMaxScrollY();
      targetY = Math.max(0, Math.min(maxY, targetY));

      if (programmatic) {
        programmatic.elapsed += dt;
        const progress = programmatic.duration > 0 ? Math.min(1, programmatic.elapsed / programmatic.duration) : 1;
        const eased = easeInOutQuart(progress);
        const nextY = programmatic.startY + (programmatic.endY - programmatic.startY) * eased;
        currentY = nextY;
        targetY = nextY;
        lastAppliedY = nextY;
        window.scrollTo(0, nextY);

        if (progress >= 1) {
          const endY = programmatic.endY;
          programmatic = null;
          currentY = endY;
          targetY = endY;
          lastAppliedY = endY;
          window.scrollTo(0, endY);
          lastTime = 0;
          return;
        }
        rafId = requestAnimationFrame(step);
        return;
      }

      const diff = targetY - currentY;
      if (Math.abs(diff) <= SETTLE_THRESHOLD_PX) {
        currentY = targetY;
        lastAppliedY = targetY;
        window.scrollTo(0, targetY);
        lastTime = 0;
        return;
      }

      const alpha = 1 - Math.exp(-dt * DAMPING_RATE);
      currentY += diff * alpha;
      lastAppliedY = currentY;
      window.scrollTo(0, currentY);
      rafId = requestAnimationFrame(step);
    };

    const wakeLoop = () => {
      if (rafId === null) {
        lastTime = 0;
        rafId = requestAnimationFrame(step);
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      if (e.deltaY === 0 && e.deltaX !== 0) return;
      const delta = normalizeWheelDeltaY(e, WHEEL_MULTIPLIER);
      if (delta === 0) return;
      if (hasNestedScrollableContainer(e.target, delta)) return;

      if (e.cancelable) e.preventDefault();
      if (programmatic) {
        programmatic = null;
        targetY = currentY;
      }
      if (rafId === null) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      targetY = Math.max(0, Math.min(getMaxScrollY(), targetY + delta));
      wakeLoop();
    };

    const handleScroll = () => {
      if (Math.abs(window.scrollY - lastAppliedY) > 4) {
        programmatic = null;
        currentY = window.scrollY;
        targetY = window.scrollY;
        lastAppliedY = window.scrollY;
        cancelLoop();
      }
    };

    const handleResize = () => {
      const maxY = getMaxScrollY();
      targetY = Math.max(0, Math.min(maxY, targetY));
      currentY = Math.max(0, Math.min(maxY, currentY));
    };

    scrollToRef.current = (target, durationSec = DEFAULT_SCROLL_DURATION_SEC) => {
      const rawTop = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY;
      const destY = Math.max(0, Math.min(getMaxScrollY(), rawTop));
      currentY = window.scrollY;
      targetY = destY;
      programmatic = {
        startY: window.scrollY,
        endY: destY,
        elapsed: 0,
        duration: durationSec,
      };
      wakeLoop();
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      cancelLoop();
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, [active]);

  // 2) Universal paint-safe highlight triggers (ignores OS reduced motion)
  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    const container = rootRef.current;
    if (!container) return;

    const nodes = Array.from(container.querySelectorAll<HTMLElement>('[data-sf-hl]'));
    if (!nodes.length) return;

    if (getReducedMotionSnapshot()) {
      nodes.forEach((el) => el.classList.add('is-highlighted'));
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      nodes.forEach((el) => el.classList.add('is-highlighted'));
      return;
    }

    let observer: IntersectionObserver | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    let raf1 = 0;
    let raf2 = 0;

    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        timerId = setTimeout(() => {
          nodes.forEach((el) => el.getBoundingClientRect());
          observer = new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  entry.target.classList.add('is-highlighted');
                  observer?.unobserve(entry.target);
                }
              });
            },
            { threshold: 0.05, rootMargin: '0px 0px -12px 0px' }
          );
          nodes.forEach((el) => observer?.observe(el));
        }, 220);
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      if (timerId) clearTimeout(timerId);
      observer?.disconnect();
    };
  }, [active]);

  // 3) Active section tracking for right-rail nav
  useEffect(() => {
    if (!active || typeof IntersectionObserver === 'undefined') return;
    const ratios = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let bestId = '';
        let bestRatio = 0;
        ratios.forEach((ratio, id) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        });
        if (bestId) setActiveSection(bestId);
      },
      { threshold: [0.15, 0.35, 0.55], rootMargin: '-10% 0px -20% 0px' }
    );

    NAV_ITEMS.forEach((item) => {
      const el = document.getElementById(item.sectionId);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [active]);

  // 4) Fit monumental CONNECT wordmark to column width
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const fitWordmark = () => {
      const slot = wordSlotRef.current;
      const probe = wordProbeRef.current;
      if (!slot || !probe) return;
      const slotW = slot.clientWidth;
      const probeW = probe.getBoundingClientRect().width;
      if (slotW > 0 && probeW > 0) {
        const fitted = Math.min(340, ((slotW * 0.945) / probeW) * 100);
        setConnectFontSizePx((prev) =>
          prev !== null && Math.abs(prev - fitted) < 0.5 ? prev : fitted
        );
      }
    };

    fitWordmark();
    let cancelled = false;
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(() => {
        if (!cancelled) fitWordmark();
      });
    }
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fitWordmark) : null;
    if (wordSlotRef.current) ro?.observe(wordSlotRef.current);
    window.addEventListener('resize', fitWordmark, { passive: true });
    return () => {
      cancelled = true;
      ro?.disconnect();
      window.removeEventListener('resize', fitWordmark);
    };
  }, [active]);

  // 5) Direct hash visit cleanup (`/shortfolio#work` -> scroll smoothly & strip hash without losing history.state)
  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    const rawHash = window.location.hash;
    if (!rawHash || rawHash.length <= 1) return;

    const sectionId = decodeURIComponent(rawHash.slice(1));
    const rafId = window.requestAnimationFrame(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        if (typeof scrollToRef.current === 'function') {
          scrollToRef.current(target, 1.2);
        } else {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
      try {
        window.history.replaceState(
          window.history.state,
          '',
          window.location.pathname + window.location.search
        );
      } catch {
        // Ignore history restrictions
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [active]);

  useEffect(() => {
    return () => {
      if (glitchTimerRef.current) clearTimeout(glitchTimerRef.current);
    };
  }, []);

  const handleNavClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    e.preventDefault();

    if (glitchTimerRef.current) clearTimeout(glitchTimerRef.current);
    setGlitchingId(null);
    window.requestAnimationFrame(() => {
      setGlitchingId(sectionId);
      glitchTimerRef.current = setTimeout(() => setGlitchingId(null), 440);
    });

    setActiveSection(sectionId);
    if (typeof scrollToRef.current === 'function') {
      scrollToRef.current(target, 1.2);
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleInquirySubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const name = inquiryName.trim();
      const email = inquiryEmail.trim();
      const message = inquiryMessage.trim();
      if (!name || !email || !message) {
        setInquiryStatus('Please fill in your name, email, and project idea.');
        setInquiryFallback(null);
        return;
      }

      const subject = `Project Inquiry: ${name}`;
      const body = `Name: ${name}\nEmail: ${email}\n\nProject Overview:\n${message}\n\nSent from parmbeer.cv/shortfolio.`;
      const copied = await copyTextToClipboard(`${siteConfig.contactEmail}\n\nSubject: ${subject}\n\n${body}`);

      setInquiryFallback({
        gmailUrl: buildGmailComposeUrl(subject, body),
        mailtoUrl: buildMailtoUrl(subject, body),
      });
      setInquiryStatus(
        copied
          ? `Copied ${siteConfig.contactEmail} & your message ✓`
          : `Ready to send to ${siteConfig.contactEmail}:`
      );
    },
    [inquiryName, inquiryEmail, inquiryMessage]
  );

  const featuredExperience = founderProfile.experience.filter((r) => r.isFeatured);
  const otherExperience = founderProfile.experience.filter((r) => !r.isFeatured);
  const primaryContact = founderProfile.contactLinks.find((item) => item.isPrimary);
  const secondaryContacts = founderProfile.contactLinks.filter((item) => !item.isPrimary);

  const renderNavLinks = () =>
    NAV_ITEMS.map((item) => {
      const isActive = activeSection === item.sectionId;
      const chars = item.label.split('');
      const lastIdx = chars.length - 1;
      return (
        <a
          key={item.sectionId}
          href={item.href}
          onClick={(e) => handleNavClick(e, item.sectionId)}
          aria-label={item.label}
          aria-current={isActive ? 'page' : undefined}
          className={`editorial-nav-item ${isActive ? 'is-active' : ''} ${glitchingId === item.sectionId ? 'is-glitching' : ''}`}
        >
          <span className="editorial-nav-inner">
            <span className="editorial-nav-brace editorial-nav-brace-left" aria-hidden="true">[</span>
            <span className="editorial-nav-content">
              <span className="editorial-nav-word" aria-hidden="true">
                {chars.map((char, charIdx) => (
                  <span
                    key={`${charIdx}-${char}`}
                    className="editorial-nav-char"
                    style={
                      {
                        '--char-idx': charIdx,
                        '--char-reverse-idx': lastIdx - charIdx,
                      } as React.CSSProperties
                    }
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </span>
                ))}
              </span>
            </span>
            <span className="editorial-nav-brace editorial-nav-brace-right" aria-hidden="true">]</span>
          </span>
        </a>
      );
    });

  const renderExperienceRow = (row: FounderExperience, isFeaturedRow = false) => (
    <div
      key={row.name}
      className={`grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,165px)_minmax(0,1fr)_auto] gap-x-4 xl:gap-x-6 gap-y-1 py-2.5 border-b border-[rgba(21,21,21,0.12)] ${isFeaturedRow ? 'mb-2' : 'last:border-b-0'}`}
    >
      <dt className="font-mono text-[12.5px] xl:text-[13px] font-medium text-[#151515] leading-[1.5]">
        {row.name}
      </dt>
      <dd className="font-mono text-[12.5px] xl:text-[13px] text-[#151515]/70 leading-[1.5] m-0 col-span-full order-3 sm:col-auto sm:order-none">
        {row.description}
      </dd>
      {row.tag && (
        <dd className="font-mono text-[11.5px] xl:text-[12.5px] text-[#151515]/70 leading-[1.5] text-right whitespace-nowrap m-0">
          {row.tag}
        </dd>
      )}
    </div>
  );

  const renderServiceRow = (row: FounderService) => (
    <div
      key={row.name}
      className="grid grid-cols-1 sm:grid-cols-[minmax(0,190px)_minmax(0,1fr)] gap-x-4 xl:gap-x-6 gap-y-1 py-2.5 border-b border-[rgba(21,21,21,0.12)] last:border-b-0"
    >
      <dt className="font-mono text-[12.5px] xl:text-[13px] font-medium text-[#151515] leading-[1.5]">
        {row.name}
      </dt>
      <dd className="font-mono text-[12.5px] xl:text-[13px] text-[#151515]/70 leading-[1.5] m-0">
        {row.description}
      </dd>
    </div>
  );

  return (
    <div
      ref={rootRef}
      className="min-h-screen w-full bg-[#FAF9F6] text-[#151515] selection:bg-[#151515] selection:text-[#FAF9F6]"
    >
      {/* EditorialLineNavigation clone + pinned top-left Full Immersive Experience CTA */}
      <div
        className={`${
          active ? 'fixed' : 'absolute'
        } top-3 left-3 sm:top-4 sm:left-5 z-50 pointer-events-auto`}
      >
        <LiquidEditorialCta
          testId="shortfolio-full-immersive-cta"
          label="Full Immersive Experience"
          href="/?experience=creatifolio"
          openInNewTab={false}
          surface="dark"
          srContext="launches full interactive Creatifolio experience"
        />
      </div>

      {active && (
        <>
          <aside
            style={{
              position: 'fixed',
              right: 0,
              top: 0,
              bottom: 0,
              height: '100dvh',
              padding: 0,
              mixBlendMode: 'difference',
              pointerEvents: 'none',
            }}
            className="z-40 hidden lg:flex flex-col select-none items-end"
            aria-label="Shortfolio Section Navigation"
          >
            <nav className="editorial-line-nav h-full pointer-events-auto" aria-label="Primary">
              <div className="editorial-nav-list py-8">{renderNavLinks()}</div>
            </nav>
          </aside>

          <aside
            style={{ mixBlendMode: 'difference' }}
            className="fixed inset-x-0 bottom-0 z-40 flex lg:hidden justify-center pointer-events-none select-none pt-3 pb-[max(8px,env(safe-area-inset-bottom,0px))] px-4"
            aria-label="Mobile Section Navigation"
          >
            <nav className="editorial-line-nav-mobile w-full pointer-events-none" aria-label="Mobile Primary">
              <div className="editorial-nav-list-mobile justify-around pointer-events-auto">
                {renderNavLinks()}
              </div>
            </nav>
          </aside>
        </>
      )}

      <main>
        <h1 className="sr-only">Parmbeer Singh — Short-Form Video Editor for Founders</h1>

        {/* ── SECTION 1: ABOUT ME & RESUME ── */}
        <section
          id="about"
          aria-label="About Parmbeer Singh"
          className="w-full bg-[#FAF9F6] text-[#151515]"
        >
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:pl-10 lg:pr-32 xl:pr-40 pt-20 pb-10 sm:pt-24 sm:pb-14 lg:pt-20 lg:pb-16 space-y-10 lg:space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.28fr)_minmax(0,0.72fr)] gap-10 lg:gap-12 items-start">
              <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,210px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,235px)_minmax(0,1fr)] gap-6 xl:gap-8 items-start">
                {/* Framed Portrait with exact 4 corner crop brackets */}
                <div className="relative aspect-[3/4] w-full max-w-[220px] sm:max-w-none bg-[#F2F0EB] shrink-0">
                  <span aria-hidden="true" className="pointer-events-none absolute -top-[7px] -left-[7px] w-[14px] h-[14px] border-t border-l border-[#151515]" />
                  <span aria-hidden="true" className="pointer-events-none absolute -top-[7px] -right-[7px] w-[14px] h-[14px] border-t border-r border-[#151515]" />
                  <span aria-hidden="true" className="pointer-events-none absolute -bottom-[7px] -left-[7px] w-[14px] h-[14px] border-b border-l border-[#151515]" />
                  <span aria-hidden="true" className="pointer-events-none absolute -bottom-[7px] -right-[7px] w-[14px] h-[14px] border-b border-r border-[#151515]" />
                  <img
                    src={founderProfile.portraitUrl}
                    alt={founderProfile.portraitAlt}
                    loading="eager"
                    decoding="sync"
                    className="absolute inset-0 w-full h-full object-cover object-[50%_15%] block"
                  />
                </div>

                {/* Annotated Bio with exact highlighter effects */}
                <div className="min-w-0">
                  <HighlightHeading id="sf-who-heading" label={founderProfile.introLabel} order={0} className="mb-3" />

                  <div className="font-sans text-[14px] xl:text-[15px] leading-[1.56] text-[#151515] max-w-[50ch] space-y-2.5">
                    {founderProfile.introParagraphs.map((paragraph) => (
                      <p key={paragraph}>
                        {splitAnnotatedParagraph(paragraph).map((seg, idx) => {
                          if (!seg.effect) return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
                          const delayMs = 120 + seg.effect.order * 65;
                          if (seg.effect.effect === 'highlight') {
                            return (
                              <span
                                key={idx}
                                data-sf-hl=""
                                className="sf-hl-phrase"
                                style={
                                  {
                                    '--sf-hl-bg': seg.effect.highlightColor ?? 'rgba(21, 21, 21, 0.09)',
                                    '--sf-hl-delay': `${delayMs}ms`,
                                  } as React.CSSProperties
                                }
                              >
                                {seg.text}
                              </span>
                            );
                          }
                          return (
                            <span
                              key={idx}
                              data-sf-hl=""
                              className="sf-hl-underline"
                              style={{ '--sf-hl-delay': `${delayMs}ms` } as React.CSSProperties}
                            >
                              {seg.text}
                            </span>
                          );
                        })}
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              {/* Connect Column */}
              <div className="lg:border-l lg:border-[rgba(21,21,21,0.12)] lg:pl-10 pt-6 lg:pt-0 border-t lg:border-t-0 border-[rgba(21,21,21,0.12)] flex flex-col gap-5">
                <div>
                  <HighlightHeading id="sf-connect-heading" label={founderProfile.connectHeading} order={1} className="mb-3" />
                  <p className="font-sans text-[14px] xl:text-[15px] leading-[1.56] text-[#151515] max-w-[38ch]">
                    {founderProfile.connectCopy}
                  </p>
                </div>

                <div className="flex flex-col items-start gap-4">
                  {primaryContact && (
                    <LiquidEditorialCta
                      label={primaryContact.label}
                      href={resolveContactHref(primaryContact.id)}
                      surface="light"
                    />
                  )}

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    {secondaryContacts.map((item) => {
                      if (item.id === 'email') {
                        return (
                          <EmailCopyLink
                            key={item.id}
                            label={item.label}
                            className="font-mono text-[12.5px] tracking-[0.03em] text-[#151515]/85 hover:text-[#151515] underline decoration-[rgba(21,21,21,0.35)] hover:decoration-[#151515] underline-offset-[5px] py-1 transition-colors"
                          />
                        );
                      }
                      const href = resolveContactHref(item.id);
                      return (
                        <a
                          key={item.id}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-[12.5px] tracking-[0.03em] text-[#151515]/85 hover:text-[#151515] underline decoration-[rgba(21,21,21,0.35)] hover:decoration-[#151515] underline-offset-[5px] py-1 transition-colors"
                        >
                          {item.label}
                        </a>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[rgba(21,21,21,0.12)] font-sans text-[12.5px] leading-relaxed text-[#151515]/70">
                  <p className="m-0 italic font-serif text-[14px] text-[#151515]/85">
                    {siteConfig.promise}
                  </p>
                </div>
              </div>
            </div>

            {/* Services & Experience Resume Tables */}
            <div className="pt-8 border-t border-[rgba(21,21,21,0.12)] grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
              <section aria-labelledby="sf-services-heading">
                <HighlightHeading id="sf-services-heading" label={founderProfile.servicesHeading} order={0} className="mb-2.5" />
                <dl className="m-0">{founderProfile.services.map(renderServiceRow)}</dl>
              </section>

              <section aria-labelledby="sf-experience-heading">
                <HighlightHeading id="sf-experience-heading" label={founderProfile.experienceHeading} order={1} className="mb-2.5" />
                <dl className="m-0">
                  {featuredExperience.map((r) => renderExperienceRow(r, true))}
                  {otherExperience.map((r) => renderExperienceRow(r, false))}
                </dl>
              </section>
            </div>
          </div>
        </section>

        {/* ── SECTION 2: SELECTED WORK ── */}
        <section
          id="work"
          aria-label="Selected Work & Films"
          className="w-full bg-[#FAF9F6] text-[#151515] py-14 sm:py-16 lg:py-20"
        >
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:pl-10 lg:pr-32 xl:pr-40 space-y-8">
            <div role="separator" aria-label="Selected Work" className="flex items-center justify-center select-none pointer-events-none">
              <div className="flex-1 h-px bg-[#151515]/15" />
              <span className="px-4 font-mono text-[10px] sm:text-[11px] font-medium tracking-[0.22em] uppercase text-[#151515]/80 whitespace-nowrap flex items-center gap-1.5">
                <span>Selected Work</span>
                <span aria-hidden="true" className="opacity-70">↓</span>
              </span>
              <div className="flex-1 h-px bg-[#151515]/15" />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.02em] text-[#151515]">
                  Best Edits &amp; Reels
                </h2>
                <p className="font-sans text-sm text-[#151515]/70 max-w-[54ch]">
                  Click any edit below to stream the watermarked reel directly in place. One reel plays at a time.
                </p>
              </div>
              <span className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#151515]/55 tabular-nums whitespace-nowrap">
                {String(portfolioWork.length).padStart(2, '0')} Selected Projects
              </span>
            </div>

            <ShortfolioReelGrid />
          </div>
        </section>

        {/* ── SECTION 3: VERIFIED CLIENT PROOF ── */}
        <section
          id="results"
          aria-label="Verified Client Results"
          className="w-full bg-[#09090C] text-[#F1EEE7] py-14 sm:py-16 lg:py-20 selection:bg-[#F1EEE7] selection:text-[#09090C]"
        >
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:pl-10 lg:pr-32 xl:pr-40 space-y-10">
            <div role="separator" aria-label="Verified Client Results" className="flex items-center justify-center select-none pointer-events-none">
              <div className="flex-1 h-px bg-[#F1EEE7]/15" />
              <span className="px-4 font-mono text-[10px] sm:text-[11px] font-medium tracking-[0.22em] uppercase text-[#F1EEE7]/80 whitespace-nowrap flex items-center gap-1.5">
                <span>Verified Results</span>
                <span aria-hidden="true" className="opacity-70">↓</span>
              </span>
              <div className="flex-1 h-px bg-[#F1EEE7]/15" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 xl:gap-8">
              {clientProofProfiles.map((profile) => (
                <article key={profile.id} className="flex flex-col justify-between border border-white/15 bg-[#111116] p-5 sm:p-6 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#F1EEE7]/55">
                          {profile.category}
                        </p>
                        <h2 className="font-display font-semibold text-xl tracking-tight text-[#F1EEE7] mt-0.5">
                          {profile.clientName}
                        </h2>
                      </div>
                      <span className="font-mono text-[11px] text-[#F1EEE7]/55 whitespace-nowrap">
                        {profile.handle}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <span className="font-display font-bold tabular-nums text-[clamp(2.5rem,4vw,3.5rem)] leading-[0.95] tracking-[-0.03em] text-[#F1EEE7]">
                        {profile.statValue}
                      </span>
                      <span className="font-display font-bold text-[clamp(1.65rem,2.6vw,2.2rem)] leading-[0.95] tracking-[-0.02em] uppercase text-[#F1EEE7]/75">
                        {profile.statUnit}
                      </span>
                    </div>

                    <div className="relative w-full aspect-[16/10] bg-[#09090C] border border-white/10 overflow-hidden">
                      <img
                        src={profile.imageUrl}
                        alt={`${profile.clientName} verified result screenshot (${profile.primaryStat})`}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>

                    <div className="grid">
                      {clientProofProfiles.map((sizer) => (
                        <p
                          key={sizer.id}
                          aria-hidden="true"
                          className="col-start-1 row-start-1 invisible pointer-events-none font-sans text-[13.5px] leading-relaxed m-0"
                        >
                          {sizer.summary}
                        </p>
                      ))}
                      <p className="col-start-1 row-start-1 font-sans text-[13.5px] leading-relaxed text-[#F1EEE7]/75 m-0">
                        {profile.summary}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {profile.tools.map((tool) => (
                        <span key={tool} className="px-2 py-0.5 border border-white/15 font-mono text-[10px] tracking-[0.1em] uppercase text-[#F1EEE7]/65">
                          {tool}
                        </span>
                      ))}
                    </div>

                    <a
                      href={profile.reelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full border border-white/25 hover:border-[#F1EEE7] hover:bg-[#F1EEE7] hover:text-[#111111] font-sans text-xs font-medium text-[#F1EEE7] transition-colors whitespace-nowrap"
                    >
                      <span>Watch on Instagram</span>
                      <span aria-hidden="true" className="text-[11px]">↗</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── SECTION 4: COMPACT FAQ ── */}
        <section
          id="faq"
          aria-label="Frequently Asked Questions"
          className="w-full bg-[#09090C] text-[#F1EEE7] py-14 sm:py-16 lg:py-20 selection:bg-[#F1EEE7] selection:text-[#09090C]"
        >
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:pl-10 lg:pr-32 xl:pr-40 space-y-6">
            <HighlightHeading id="sf-faq-heading" label="Quick Answers" surface="dark" order={0} className="mb-1" />

            <div className="divide-y divide-white/10 border-y border-white/10">
              {faqItems.map((item, idx) => (
                <details key={item.question} className="group py-4 sm:py-5">
                  <summary className="flex items-baseline justify-between gap-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                    <span className="flex items-baseline gap-3 min-w-0">
                      <span aria-hidden="true" className="font-mono text-[11px] tracking-[0.18em] text-[#FF8B4D] shrink-0 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-sans text-[15px] sm:text-base font-medium text-[#F1EEE7] group-hover:text-white">
                        {item.question}
                      </span>
                    </span>
                    <span aria-hidden="true" className="font-mono text-sm text-[#F1EEE7]/55 shrink-0 transition-transform duration-200 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 pl-7 sm:pl-8 font-sans text-sm leading-relaxed text-[#F1EEE7]/70 max-w-[70ch] m-0">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* ── CONNECT SECTION (EXACT MATCH TO www.parmbeer.cv) ── */}
      <footer
        id="contact"
        role="contentinfo"
        aria-label="Connect with Parmbeer Singh"
        className="relative z-10 w-full bg-[#09090C] text-[#FAF9F6] px-5 sm:px-8 lg:pl-12 lg:pr-32 xl:pr-40 pt-12 sm:pt-14 pb-20 lg:pb-14 overflow-hidden"
      >
        <div className="w-full max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div ref={wordSlotRef} className="lg:col-span-7 relative flex flex-col items-start overflow-visible px-1 py-2 gap-6">
            <span
              ref={wordProbeRef}
              aria-hidden="true"
              style={{ fontSize: '100px' }}
              className="pointer-events-none invisible fixed -top-[9999px] left-0 font-display font-bold leading-[0.88] tracking-[-0.032em] uppercase whitespace-nowrap inline-flex items-baseline"
            >
              {CONNECT_LETTERS.map((char, idx) => (
                <span
                  key={`probe-${char}-${idx}`}
                  style={idx === 6 ? { marginLeft: '-0.028em' } : undefined}
                  className="inline-block leading-[0.88] py-[0.02em]"
                >
                  {char}
                </span>
              ))}
            </span>

            <h2
              aria-label={CONNECT_WORD}
              style={connectFontSizePx !== null ? { fontSize: `${connectFontSizePx.toFixed(2)}px` } : undefined}
              className="w-full font-display font-bold text-[clamp(3.6rem,11vw,14rem)] leading-[0.88] tracking-[-0.032em] uppercase text-[#F1EEE7] whitespace-nowrap select-none m-0"
            >
              <span className="sr-only">{CONNECT_WORD}</span>
              <span aria-hidden="true" className="inline-flex items-baseline">
                {CONNECT_LETTERS.map((char, idx) => (
                  <span
                    key={`${char}-${idx}`}
                    style={idx === 6 ? { marginLeft: '-0.028em' } : undefined}
                    className="inline-block leading-[1.02] py-[0.02em]"
                  >
                    {char}
                  </span>
                ))}
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-white/10 lg:pl-8 flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={siteConfig.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 py-3 px-6 rounded-full bg-[#F1EEE7] hover:bg-white text-[#111111] font-sans text-sm sm:text-[15px] font-semibold transition-colors"
              >
                <span>Book a Call</span>
                <span className="text-[#111111]/70 text-xs" aria-hidden="true">↗</span>
              </a>
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 py-3 px-6 rounded-full bg-white/8 hover:bg-white/15 border border-white/20 hover:border-white/40 font-sans text-sm sm:text-[15px] font-medium text-[#F1EEE7] transition-colors"
              >
                <span>WhatsApp</span>
                <span className="text-white/60 text-xs" aria-hidden="true">↗</span>
              </a>
              <EmailCopyLink
                label="Email"
                className="inline-flex items-center gap-2 py-3 px-6 rounded-full bg-white/8 hover:bg-white/15 border border-white/20 hover:border-white/40 font-sans text-sm sm:text-[15px] font-medium text-[#F1EEE7] transition-colors"
              />
            </div>

            <form onSubmit={handleInquirySubmit} className="space-y-3 pt-4 border-t border-white/10">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sf-inquiry-name" className="block font-sans text-[11px] text-white/60 mb-1">
                    Name
                  </label>
                  <input
                    id="sf-inquiry-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    value={inquiryName}
                    onChange={(e) => setInquiryName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2 rounded-md bg-black/50 border border-white/15 text-[#F1EEE7] placeholder-white/30 focus:outline-none focus:border-white/45 font-sans text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="sf-inquiry-email" className="block font-sans text-[11px] text-white/60 mb-1">
                    Email
                  </label>
                  <input
                    id="sf-inquiry-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={inquiryEmail}
                    onChange={(e) => setInquiryEmail(e.target.value)}
                    placeholder={siteConfig.contactEmail}
                    className="w-full px-3.5 py-2 rounded-md bg-black/50 border border-white/15 text-[#F1EEE7] placeholder-white/30 focus:outline-none focus:border-white/45 font-sans text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
                <div className="flex-1">
                  <label htmlFor="sf-inquiry-msg" className="block font-sans text-[11px] text-white/60 mb-1">
                    Message
                  </label>
                  <input
                    id="sf-inquiry-msg"
                    name="message"
                    type="text"
                    required
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    placeholder="What do you need?"
                    className="w-full px-3.5 py-2 rounded-md bg-black/50 border border-white/15 text-[#F1EEE7] placeholder-white/30 focus:outline-none focus:border-white/45 font-sans text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="py-2.5 px-5 rounded-full bg-[#F1EEE7] text-[#111111] font-sans text-xs font-semibold tracking-wide hover:bg-white transition-colors cursor-pointer shrink-0"
                >
                  Send Message
                </button>
              </div>

              {inquiryStatus && (
                <p className="font-sans text-xs text-white/85 m-0" aria-live="polite">
                  {inquiryStatus}
                </p>
              )}
              {inquiryFallback && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={inquiryFallback.gmailUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 py-2 px-4 rounded-full bg-[#F1EEE7] text-[#111111] font-sans text-xs font-semibold hover:bg-white transition-colors"
                  >
                    <span>Open in Gmail</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={inquiryFallback.mailtoUrl}
                    className="font-mono text-[11px] tracking-[0.04em] text-white/65 hover:text-white underline underline-offset-4 transition-colors"
                  >
                    Open Mail App
                  </a>
                </div>
              )}
            </form>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ShortfolioPageContent;

"use client";

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useIsClient } from '@/hooks/useIsClient';
import { EASE_SHUTTER } from '@/lib/intro-state';
import { siteConfig } from '@/content/site';
import { LiquidGlassNotch } from '@/components/hello/LiquidGlassNotch';
import { BracedTwistLabel } from './BracedTwistLabel';
import { notifyConnectState } from './useConnectState';
import { FilmGrainOverlay } from '@/components/shared/FilmGrainOverlay';
import { EmailCopyLink } from '@/components/shared/EmailCopyLink';
import { buildGmailComposeUrl, buildMailtoUrl, copyTextToClipboard } from '@/lib/copy-email';

const CONNECT_WORD = 'CONNECT';
const CONNECT_LETTERS = CONNECT_WORD.split('');
const CONNECT_CENTER_INDEX = (CONNECT_LETTERS.length - 1) / 2;
const DRAWER_DURATION_SEC = 1.05;
const REVERSE_WHEEL_THRESHOLD = 120;
const REVERSE_TOUCH_THRESHOLD = 75;

interface ConnectWithMeProps {
  variant?: 'line-nav' | 'header' | 'standalone';
  surface?: 'dark' | 'light';
  className?: string;
  tabIndex?: number;
}

export const ConnectWithMe: React.FC<ConnectWithMeProps> = ({
  variant = 'line-nav',
  className = '',
  tabIndex,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [footerHeight, setFooterHeight] = useState<number | null>(null);
  const [connectFontSizePx, setConnectFontSizePx] = useState<number | null>(null);
  const [notchPointerRatio, setNotchPointerRatio] = useState({ x: 0.5, y: 0.2 });
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquiryStatus, setInquiryStatus] = useState<string | null>(null);
  const [inquiryFallback, setInquiryFallback] = useState<{ gmailUrl: string; mailtoUrl: string } | null>(null);
  const [isTriggerGlitching, setIsTriggerGlitching] = useState(false);
  const mounted = useIsClient();
  const glitchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const wordSlotRef = useRef<HTMLDivElement>(null);
  const wordProbeRef = useRef<HTMLSpanElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const reverseWheelAccumRef = useRef<number>(0);
  const reverseWheelDecayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const handleOpen = () => {
    if (typeof window !== 'undefined') {
      if (glitchTimerRef.current) clearTimeout(glitchTimerRef.current);
      setIsTriggerGlitching(false);
      window.requestAnimationFrame(() => {
        setIsTriggerGlitching(true);
        glitchTimerRef.current = setTimeout(() => {
          setIsTriggerGlitching(false);
        }, 440);
      });
    }
    setIsOpen(true);
    setInquiryStatus(null);
    setInquiryFallback(null);
    notifyConnectState(true);
  };

  useEffect(() => {
    return () => {
      if (glitchTimerRef.current) clearTimeout(glitchTimerRef.current);
    };
  }, []);

  const handleClose = React.useCallback(() => {
    setIsOpen(false);
    setInquiryStatus(null);
    setInquiryFallback(null);
    notifyConnectState(false);
    setTimeout(() => {
      triggerButtonRef.current?.focus();
    }, 50);
  }, []);

  // Match drawer height to #contact footer and fit CONNECT wordmark cleanly to its column width
  useEffect(() => {
    if (!mounted || typeof window === 'undefined') return;

    const syncGeometry = () => {
      const footerEl = document.getElementById('contact');
      if (footerEl) {
        const h = Math.round(footerEl.getBoundingClientRect().height);
        if (h > 120) {
          setFooterHeight(h);
        }
      }

      const slot = wordSlotRef.current;
      const probe = wordProbeRef.current;
      if (slot && probe) {
        const slotW = slot.clientWidth;
        const probeW = probe.getBoundingClientRect().width;
        if (slotW > 0 && probeW > 0) {
          const fitted = Math.min(340, ((slotW * 0.945) / probeW) * 100);
          setConnectFontSizePx((prev) =>
            prev !== null && Math.abs(prev - fitted) < 0.5 ? prev : fitted
          );
        }
      }
    };

    syncGeometry();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncGeometry) : null;
    if (wordSlotRef.current) ro?.observe(wordSlotRef.current);
    window.addEventListener('resize', syncGeometry, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncGeometry);
    };
  }, [mounted, isOpen]);

  // Lock background page scroll without setting overflow:hidden on body/html,
  // preserving position:sticky stages (e.g. VerifiedProofSection pages 2 & 3).
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined' || typeof document === 'undefined') return;

    const lockedScrollY = window.scrollY;
    const prevScrollLocked = document.documentElement.dataset.scrollLocked;
    const prevOverscroll = document.body.style.overscrollBehavior;

    document.documentElement.dataset.scrollLocked = 'true';
    document.body.style.overscrollBehavior = 'none';

    const handleLockedScroll = () => {
      if (Math.abs(window.scrollY - lockedScrollY) > 1) {
        window.scrollTo(0, lockedScrollY);
      }
    };

    const handleScrollKeys = (e: KeyboardEvent) => {
      const scrollKeys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];
      if (!scrollKeys.includes(e.key)) return;

      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
          return;
        }
        if (scrollBodyRef.current?.contains(target)) {
          const el = scrollBodyRef.current;
          if (el.scrollHeight > el.clientHeight + 2) return;
        }
      }
      e.preventDefault();
    };

    window.addEventListener('scroll', handleLockedScroll, { passive: true });
    window.addEventListener('keydown', handleScrollKeys, { capture: true });

    return () => {
      if (prevScrollLocked === undefined) {
        delete document.documentElement.dataset.scrollLocked;
      } else {
        document.documentElement.dataset.scrollLocked = prevScrollLocked;
      }
      document.body.style.overscrollBehavior = prevOverscroll;
      window.removeEventListener('scroll', handleLockedScroll);
      window.removeEventListener('keydown', handleScrollKeys, { capture: true });
    };
  }, [isOpen]);

  // Keyboard accessibility: Escape to close & initial focus management
  useEffect(() => {
    if (!isOpen) return;

    const focusTimer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleClose]);

  // Click outside to close
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        dialogRef.current &&
        !dialogRef.current.contains(target) &&
        containerRef.current &&
        !containerRef.current.contains(target)
      ) {
        handleClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen, handleClose]);

  // Isolate scroll strictly inside the Connect drawer; reverse scroll at top closes the drawer
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;

    const resetAccum = () => {
      reverseWheelAccumRef.current = 0;
      if (reverseWheelDecayRef.current) {
        clearTimeout(reverseWheelDecayRef.current);
        reverseWheelDecayRef.current = null;
      }
    };

    const handleWheel = (e: WheelEvent) => {
      const scrollEl = scrollBodyRef.current;
      const target = e.target as Node | null;
      const insideScrollBody = Boolean(scrollEl && target && scrollEl.contains(target));
      const canScrollInternally = Boolean(
        scrollEl && scrollEl.scrollHeight > scrollEl.clientHeight + 2
      );

      if (insideScrollBody && canScrollInternally && scrollEl) {
        const atTop = scrollEl.scrollTop <= 1;
        const atBottom = scrollEl.scrollTop + scrollEl.clientHeight >= scrollEl.scrollHeight - 1;

        if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) {
          e.stopPropagation();
          resetAccum();
          return;
        }
      }

      if (e.cancelable) e.preventDefault();
      e.stopPropagation();

      if (e.deltaY < 0) {
        reverseWheelAccumRef.current += Math.abs(e.deltaY);
        if (reverseWheelDecayRef.current) clearTimeout(reverseWheelDecayRef.current);
        reverseWheelDecayRef.current = setTimeout(resetAccum, 240);

        if (reverseWheelAccumRef.current >= REVERSE_WHEEL_THRESHOLD) {
          resetAccum();
          handleClose();
        }
      } else if (e.deltaY > 0) {
        resetAccum();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartYRef.current = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null || e.touches.length !== 1) return;
      const scrollEl = scrollBodyRef.current;
      const target = e.target as Node | null;
      const insideScrollBody = Boolean(scrollEl && target && scrollEl.contains(target));
      const canScrollInternally = Boolean(
        scrollEl && scrollEl.scrollHeight > scrollEl.clientHeight + 2
      );

      if (insideScrollBody && canScrollInternally && scrollEl && scrollEl.scrollTop > 1) {
        e.stopPropagation();
        return;
      }

      if (!insideScrollBody && e.cancelable) {
        e.preventDefault();
      }
      e.stopPropagation();

      const deltaDown = e.touches[0].clientY - touchStartYRef.current;
      if (deltaDown >= REVERSE_TOUCH_THRESHOLD) {
        touchStartYRef.current = null;
        handleClose();
      }
    };

    const handleTouchEnd = () => {
      touchStartYRef.current = null;
    };

    window.addEventListener('wheel', handleWheel, { passive: false, capture: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true, capture: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false, capture: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true, capture: true });

    return () => {
      resetAccum();
      window.removeEventListener('wheel', handleWheel, { capture: true });
      window.removeEventListener('touchstart', handleTouchStart, { capture: true });
      window.removeEventListener('touchmove', handleTouchMove, { capture: true });
      window.removeEventListener('touchend', handleTouchEnd, { capture: true });
    };
  }, [isOpen, handleClose]);

  // Handle direct inquiry form submission without auto-invoking broken mailto: handlers
  const handleInquirySubmit = async (e: React.FormEvent) => {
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
    const body = `Name: ${name}\nEmail: ${email}\n\nProject Overview:\n${message}\n\nSent from parmbeer.cv inquiry modal.`;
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
  };

  return (
    <div ref={containerRef} className={`relative select-none ${className}`}>
      {/* ── TRIGGER BUTTON VARIANTS ── */}
      {variant === 'line-nav' && (
        <button
          ref={triggerButtonRef}
          type="button"
          onClick={handleOpen}
          tabIndex={tabIndex}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-label="Connect With Me"
          data-cursor="open"
          className={`editorial-nav-item ${isTriggerGlitching ? 'is-glitching' : ''}`}
        >
          <span className="editorial-nav-inner">
            <span className="editorial-nav-brace editorial-nav-brace-left" aria-hidden="true">
              [
            </span>
            <span className="editorial-nav-content">
              <BracedTwistLabel label="CONNECT" />
            </span>
            <span className="editorial-nav-brace editorial-nav-brace-right" aria-hidden="true">
              ]
            </span>
          </span>
        </button>
      )}

      {variant === 'header' && (
        <button
          ref={triggerButtonRef}
          type="button"
          onClick={handleOpen}
          tabIndex={tabIndex}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className="rounded-full border border-line-dark px-4 py-1.5 font-sans text-xs uppercase tracking-widest text-off-white hover:border-off-white transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-off-white"
        >
          Connect
        </button>
      )}

      {variant === 'standalone' && (
        <button
          ref={triggerButtonRef}
          type="button"
          onClick={handleOpen}
          tabIndex={tabIndex}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className="rounded-full border border-[rgba(250,249,246,0.18)] bg-[#09090C] px-5 py-2 font-sans text-xs uppercase tracking-widest text-[#FAF9F6] hover:border-[#FAF9F6]/60 hover:bg-[#14141B] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF9F6]"
        >
          Connect With Me
        </button>
      )}

      {/* ── PORTALED BOTTOM FOOTER-STYLE CONNECT DRAWER ── */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <div
                className="fixed inset-0 z-[100] flex flex-col justify-end"
                role="dialog"
                aria-modal="true"
                aria-labelledby="connect-dialog-title"
              >
                {/* Transparent click-outside overlay (keeps background sections un-dimmed) */}
                <div
                  className="fixed inset-0 bg-transparent"
                  onClick={handleClose}
                />

                {/* Bottom Drawer matching #contact Footer size, EASE_SHUTTER timing & PARMBEER footer typography */}
                <motion.div
                  ref={dialogRef}
                  initial={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
                  animate={shouldReduceMotion ? { opacity: 1 } : { y: '0%' }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
                  transition={{
                    duration: shouldReduceMotion ? 0.35 : DRAWER_DURATION_SEC,
                    ease: EASE_SHUTTER,
                  }}
                  className="relative z-10 w-full bg-[#09090C] border-t border-white/15 text-[#FAF9F6] overflow-visible"
                >
                  <FilmGrainOverlay surface="dark" />
                  {/* Top-Centered Liquid Glass CLOSE Pill (slides in from bottom and returns to bottom) */}
                  <div
                    className="absolute left-1/2 -translate-x-1/2 z-20 pointer-events-auto"
                    style={{
                      bottom: 'calc(100% + 10px)',
                      width: 'clamp(128px, 12vw, 148px)',
                      height: '44px',
                    }}
                  >
                    <motion.div
                      initial={shouldReduceMotion ? { opacity: 0 } : { y: 72, opacity: 0 }}
                      animate={shouldReduceMotion ? { opacity: 1 } : { y: 0, opacity: 1 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { y: 72, opacity: 0 }}
                      transition={{
                        duration: shouldReduceMotion ? 0.25 : DRAWER_DURATION_SEC,
                        ease: EASE_SHUTTER,
                      }}
                      className="w-full h-full"
                    >
                      <button
                        ref={closeButtonRef}
                        type="button"
                        onClick={handleClose}
                        onMouseMove={(e) => {
                          if (shouldReduceMotion) return;
                          const rect = e.currentTarget.getBoundingClientRect();
                          setNotchPointerRatio({
                            x: Math.max(0, Math.min(1, (e.clientX - rect.left) / (rect.width || 1))),
                            y: Math.max(0, Math.min(1, (e.clientY - rect.top) / (rect.height || 1))),
                          });
                        }}
                        onMouseLeave={() => setNotchPointerRatio({ x: 0.5, y: 0.2 })}
                        aria-label="Close connect drawer"
                        className="group relative block w-full h-full rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F6F2]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black cursor-pointer"
                      >
                        <LiquidGlassNotch
                          label="CLOSE"
                          isOpen={true}
                          shouldReduceMotion={shouldReduceMotion}
                          pointerRatio={notchPointerRatio}
                          width={144}
                          height={44}
                          radius={22}
                          bevelWidth={17}
                          refractionScale={38}
                          chromaticSpread={10}
                        />
                      </button>
                    </motion.div>
                  </div>

                  {/* Inner Scrollable Footer-Sized Band (isolated scroll container) */}
                  <div
                    ref={scrollBodyRef}
                    data-scroll-prevent="true"
                    style={
                      footerHeight !== null
                        ? { minHeight: `${Math.min(footerHeight, 420)}px` }
                        : undefined
                    }
                    className="relative z-10 w-full max-h-[calc(100dvh-76px)] overflow-y-auto overscroll-contain px-5 sm:px-8 lg:px-12 py-6 sm:py-7 flex flex-col justify-center"
                  >
                    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                      {/* Left: Full-width fitted CONNECT wordmark with symmetric center-outward reveal */}
                      <div ref={wordSlotRef} className="lg:col-span-7 relative flex items-center overflow-visible px-2 py-2">
                        {/* Off-screen measurement probe for exact full-width fit */}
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
                          id="connect-dialog-title"
                          aria-label={CONNECT_WORD}
                          style={
                            connectFontSizePx !== null
                              ? { fontSize: `${connectFontSizePx.toFixed(2)}px` }
                              : undefined
                          }
                          className="w-full font-display font-bold text-[clamp(3.6rem,11vw,14rem)] leading-[0.88] tracking-[-0.032em] uppercase text-[#F1EEE7] whitespace-nowrap select-none"
                        >
                          <span className="sr-only">{CONNECT_WORD}</span>
                          <span aria-hidden="true" className="inline-flex items-baseline">
                            {CONNECT_LETTERS.map((char, idx) => {
                              const distanceRank = Math.floor(Math.abs(idx - CONNECT_CENTER_INDEX));
                              return (
                                <span
                                  key={`${char}-${idx}`}
                                  style={{
                                    ...(idx === 6 ? { marginLeft: '-0.028em' } : {}),
                                    clipPath: 'inset(0 -0.15em)',
                                  }}
                                  className="inline-block leading-[1.02] py-[0.02em]"
                                >
                                  <motion.span
                                    initial={shouldReduceMotion ? { y: '0%' } : { y: '-112%' }}
                                    animate={{ y: '0%' }}
                                    exit={shouldReduceMotion ? { y: '0%' } : { y: '-112%' }}
                                    transition={
                                      shouldReduceMotion
                                        ? { duration: 0 }
                                        : {
                                            type: 'spring',
                                            stiffness: 105,
                                            damping: 22,
                                            mass: 0.48,
                                            delay: 0.24 + distanceRank * 0.085,
                                          }
                                    }
                                    className="inline-block will-change-transform"
                                  >
                                    {char}
                                  </motion.span>
                                </span>
                              );
                            })}
                          </span>
                        </h2>
                      </div>

                      {/* Right: Centered larger CTAs, clean 2-row form directly below */}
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

                        <form
                          onSubmit={handleInquirySubmit}
                          className="space-y-3 pt-4 border-t border-white/10"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label htmlFor="inquiry-name" className="block font-sans text-[11px] text-white/60 mb-1">
                                Name
                              </label>
                              <input
                                id="inquiry-name"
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
                              <label htmlFor="inquiry-email" className="block font-sans text-[11px] text-white/60 mb-1">
                                Email
                              </label>
                              <input
                                id="inquiry-email"
                                type="email"
                                required
                                autoComplete="email"
                                value={inquiryEmail}
                                onChange={(e) => setInquiryEmail(e.target.value)}
                                placeholder="contact@parmbeer.cv"
                                className="w-full px-3.5 py-2 rounded-md bg-black/50 border border-white/15 text-[#F1EEE7] placeholder-white/30 focus:outline-none focus:border-white/45 font-sans text-sm"
                              />
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
                            <div className="flex-1">
                              <label htmlFor="inquiry-msg" className="block font-sans text-[11px] text-white/60 mb-1">
                                Message
                              </label>
                              <input
                                id="inquiry-msg"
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
                            <p className="font-sans text-xs text-white/85">{inquiryStatus}</p>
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
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};

export default ConnectWithMe;

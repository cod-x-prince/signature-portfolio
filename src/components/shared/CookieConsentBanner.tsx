"use client";

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useIsClient } from '@/hooks/useIsClient';
import {
  CONSENT_COOKIE_NAME,
  LEAD_SUBMITTED_COOKIE_NAME,
  getConsentStatus,
  getCookie,
  setCookie,
} from '@/lib/cookies';

interface CookieConsentBannerProps {
  isReady: boolean;
}

type BannerStage = 'hidden' | 'consent' | 'contact' | 'submitted';

const SESSION_DISMISS_KEY = 'parmbeer_lead_dismissed';

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({ isReady }) => {
  const isClient = useIsClient();
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [stage, setStage] = useState<BannerStage>('hidden');
  const [isWhoSheetActive, setIsWhoSheetActive] = useState(false);
  const [hasHelloSettled, setHasHelloSettled] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isClient) return;
    const handleWhoSheetChange = (e: Event) => {
      const customEvent = e as CustomEvent<{
        isOpen?: boolean;
        isActive?: boolean;
        hasInitialSettled?: boolean;
      }>;
      if (!customEvent.detail) return;
      const active =
        typeof customEvent.detail.isActive === 'boolean'
          ? customEvent.detail.isActive
          : Boolean(customEvent.detail.isOpen);
      setIsWhoSheetActive(active);
      if (customEvent.detail.hasInitialSettled) {
        setHasHelloSettled(true);
      }
    };
    const handleInitialSettled = () => {
      setHasHelloSettled(true);
    };
    window.addEventListener('who-sheet-state-change', handleWhoSheetChange);
    window.addEventListener('who-sheet-initial-settled', handleInitialSettled);
    return () => {
      window.removeEventListener('who-sheet-state-change', handleWhoSheetChange);
      window.removeEventListener('who-sheet-initial-settled', handleInitialSettled);
    };
  }, [isClient]);

  useEffect(() => {
    if (!isClient || !isReady || !hasHelloSettled || isWhoSheetActive) return;

    const consent = getConsentStatus();
    const leadSubmitted = getCookie(LEAD_SUBMITTED_COOKIE_NAME) === '1';
    const dismissedThisSession =
      typeof sessionStorage !== 'undefined' &&
      sessionStorage.getItem(SESSION_DISMISS_KEY) === '1';

    if (consent === 'declined' || leadSubmitted) {
      return;
    }

    const timer = setTimeout(() => {
      if (consent === 'accepted') {
        setStage(dismissedThisSession ? 'hidden' : 'contact');
      } else {
        setStage('consent');
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [isClient, isReady, hasHelloSettled, isWhoSheetActive]);

  const handleAcceptCookies = () => {
    setCookie(CONSENT_COOKIE_NAME, 'accepted', 180);
    setErrorMessage(null);
    setStage('contact');
  };

  const handleDeclineCookies = () => {
    setCookie(CONSENT_COOKIE_NAME, 'declined', 30);
    setStage('hidden');
  };

  const handleDismissContact = () => {
    try {
      sessionStorage.setItem(SESSION_DISMISS_KEY, '1');
    } catch {
      // Ignore storage quota / privacy mode failures
    }
    setStage('hidden');
  };

  const handleSubmitLead = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const phoneDigits = trimmedPhone.replace(/\D/g, '');

    if (!trimmedEmail && !trimmedPhone) {
      setErrorMessage('Add an email or phone number so I can reach out.');
      return;
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (trimmedPhone && (phoneDigits.length < 7 || phoneDigits.length > 18)) {
      setErrorMessage('Please enter a valid phone / WhatsApp number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: trimmedEmail,
          phone: trimmedPhone,
          pageUrl: window.location.href,
          referrer: document.referrer || '',
          utmSource: params.get('utm_source') || '',
          utmMedium: params.get('utm_medium') || '',
          utmCampaign: params.get('utm_campaign') || '',
          consentAccepted: true,
          website: honeypot,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setErrorMessage(data.error || 'Could not save your details right now.');
        return;
      }

      setCookie(LEAD_SUBMITTED_COOKIE_NAME, '1', 365);
      setStage('submitted');
      setTimeout(() => {
        setStage('hidden');
      }, 2200);
    } catch {
      setErrorMessage('Network error while saving your details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!isClient || stage === 'hidden' || isWhoSheetActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (stage === 'consent') {
          setCookie(CONSENT_COOKIE_NAME, 'declined', 30);
          setStage('hidden');
        } else if (stage === 'contact') {
          try {
            sessionStorage.setItem(SESSION_DISMISS_KEY, '1');
          } catch {
            // Ignore storage quota failures
          }
          setStage('hidden');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isClient, stage, isWhoSheetActive]);

  const shouldShow = stage !== 'hidden' && !isWhoSheetActive;
  const tapAnim = shouldReduceMotion ? undefined : { scale: 0.97 };
  const hoverAnim = shouldReduceMotion ? undefined : { scale: 1.015 };
  const stageTransition = {
    duration: shouldReduceMotion ? 0.12 : 0.22,
    ease: [0.22, 1, 0.36, 1] as const,
  };

  return (
    <AnimatePresence>
      {shouldShow && (
        <div className="fixed inset-0 z-30 flex items-center justify-center p-4 pointer-events-none">
          <motion.aside
            key="cookie-consent-card"
            role="dialog"
            aria-modal="false"
            aria-label="Cookie Preferences and Direct Contact"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: shouldReduceMotion ? 0.15 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto w-full max-w-[390px] rounded-2xl bg-[#000000]/95 backdrop-blur-md border border-white/20 p-5 sm:p-6 text-[#FFFFFF] shadow-[0_24px_64px_rgba(0,0,0,0.85)]"
          >
            <AnimatePresence mode="wait">
              {stage === 'consent' && (
                <motion.div
                  key="stage-consent"
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={stageTransition}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/55">
                      Cookie Preferences
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="font-display font-semibold text-base sm:text-[17px] tracking-tight text-white">
                      Essential cookies &amp; direct contact
                    </h2>
                    <p className="font-sans text-[13px] leading-relaxed text-white/75">
                      I use essential cookies to remember your preferences and allow you to optionally share your contact details for a project follow-up.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 pt-1">
                    <motion.button
                      type="button"
                      whileHover={hoverAnim}
                      whileTap={tapAnim}
                      onClick={handleAcceptCookies}
                      className="flex-1 min-h-[42px] px-4 py-2 rounded-full bg-[#FFFFFF] text-[#000000] font-mono text-[11px] font-semibold tracking-[0.14em] uppercase hover:bg-white/90 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                    >
                      Accept
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={hoverAnim}
                      whileTap={tapAnim}
                      onClick={handleDeclineCookies}
                      className="min-h-[42px] px-4 py-2 rounded-full border border-white/25 text-white/80 hover:text-white hover:border-white transition-colors font-mono text-[11px] tracking-[0.14em] uppercase cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                    >
                      Decline
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {stage === 'contact' && (
                <motion.form
                  key="stage-contact"
                  onSubmit={handleSubmitLead}
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={stageTransition}
                  className="space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="block font-mono text-[10px] tracking-[0.2em] uppercase text-white/55">
                        Direct Contact
                      </span>
                      <p className="mt-1 font-sans text-[13px] leading-snug text-white/85">
                        Leave your email or WhatsApp and I&apos;ll send over tailored ideas for your brand.
                      </p>
                    </div>
                    <motion.button
                      type="button"
                      whileHover={hoverAnim}
                      whileTap={tapAnim}
                      onClick={handleDismissContact}
                      aria-label="Close contact prompt"
                      className="min-w-[32px] min-h-[32px] -mr-1 -mt-1 rounded-full flex items-center justify-center text-white/55 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                    >
                      ✕
                    </motion.button>
                  </div>

                  {/* Honeypot field hidden from human users */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    className="sr-only"
                    aria-hidden="true"
                  />

                  <div className="space-y-2">
                    <input
                      type="text"
                      name="name"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name (optional)"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/20 text-[13px] text-white placeholder-white/40 focus:outline-none focus:border-white focus:bg-white/[0.07] transition-colors font-sans"
                    />
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email address"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/20 text-[13px] text-white placeholder-white/40 focus:outline-none focus:border-white focus:bg-white/[0.07] transition-colors font-sans"
                    />
                    <input
                      type="tel"
                      name="phone"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone / WhatsApp number"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/20 text-[13px] text-white placeholder-white/40 focus:outline-none focus:border-white focus:bg-white/[0.07] transition-colors font-sans"
                    />
                  </div>

                  {errorMessage && (
                    <p role="alert" className="border-l-2 border-white pl-2.5 font-mono text-[11px] text-white/90">
                      {errorMessage}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <motion.button
                      type="button"
                      whileHover={hoverAnim}
                      whileTap={tapAnim}
                      onClick={handleDismissContact}
                      className="font-mono text-[10px] tracking-[0.14em] uppercase text-white/55 hover:text-white transition-colors cursor-pointer py-2 px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded"
                    >
                      Maybe later
                    </motion.button>
                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      whileHover={isSubmitting ? undefined : hoverAnim}
                      whileTap={isSubmitting ? undefined : tapAnim}
                      className="min-h-[40px] px-5 py-2 rounded-full bg-[#FFFFFF] text-[#000000] font-mono text-[11px] font-semibold tracking-[0.12em] uppercase hover:bg-white/90 disabled:opacity-60 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                    >
                      {isSubmitting ? 'Saving...' : 'Share Details'}
                    </motion.button>
                  </div>
                </motion.form>
              )}

              {stage === 'submitted' && (
                <motion.div
                  key="stage-submitted"
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={stageTransition}
                  className="py-1 space-y-1.5"
                >
                  <span className="block font-mono text-[10px] tracking-[0.2em] uppercase text-white/55">
                    Saved
                  </span>
                  <p className="font-sans text-[13px] leading-relaxed text-white">
                    Thank you. Your details are saved and I&apos;ll be in touch soon.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsentBanner;

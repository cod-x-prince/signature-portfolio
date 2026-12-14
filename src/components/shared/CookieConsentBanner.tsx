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
  const [isWhoSheetOpen, setIsWhoSheetOpen] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isClient) return;
    const handleWhoSheetChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ isOpen: boolean }>;
      if (customEvent.detail && typeof customEvent.detail.isOpen === 'boolean') {
        setIsWhoSheetOpen(customEvent.detail.isOpen);
      }
    };
    window.addEventListener('who-sheet-state-change', handleWhoSheetChange);
    return () => window.removeEventListener('who-sheet-state-change', handleWhoSheetChange);
  }, [isClient]);

  useEffect(() => {
    if (!isClient || !isReady) return;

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
    }, 900);

    return () => clearTimeout(timer);
  }, [isClient, isReady]);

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

  const shouldShow = stage !== 'hidden' && !isWhoSheetOpen;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.aside
          key="cookie-consent-card"
          role="region"
          aria-label="Cookie Preferences and Direct Contact"
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: shouldReduceMotion ? 0.15 : 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-14 lg:bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:w-[376px] max-w-[calc(100vw-2rem)] z-30 rounded-xl bg-[#151515]/95 backdrop-blur-md border border-white/15 p-4 sm:p-5 text-[#F1EEE7] shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
        >
          {stage === 'consent' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#FF8B4D]">
                  [ COOKIES &amp; CONNECT ]
                </span>
              </div>
              <p className="font-sans text-[13px] leading-relaxed text-[#F1EEE7]/85">
                I use essential cookies to remember your preferences and let you share your email or
                WhatsApp if you&apos;d like a personal project pitch.
              </p>
              <div className="flex items-center gap-2.5 pt-0.5">
                <button
                  type="button"
                  onClick={handleAcceptCookies}
                  className="flex-1 min-h-[42px] px-4 py-2 rounded-full bg-[#F1EEE7] text-[#151515] font-mono text-[11px] font-semibold tracking-[0.14em] uppercase hover:bg-white transition-colors cursor-pointer"
                >
                  Accept
                </button>
                <button
                  type="button"
                  onClick={handleDeclineCookies}
                  className="min-h-[42px] px-4 py-2 rounded-full border border-white/20 text-[#F1EEE7]/75 hover:text-white hover:border-white/45 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
                >
                  Decline
                </button>
              </div>
            </div>
          )}

          {stage === 'contact' && (
            <form onSubmit={handleSubmitLead} className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="block font-mono text-[10px] tracking-[0.2em] uppercase text-[#FF8B4D]">
                    [ QUICK PITCH OPT-IN ]
                  </span>
                  <p className="mt-1 font-sans text-[13px] leading-snug text-[#F1EEE7]/85">
                    Leave your email or WhatsApp and I&apos;ll send over ideas tailored to your brand.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDismissContact}
                  aria-label="Close contact prompt"
                  className="min-w-[32px] min-h-[32px] -mr-1 -mt-1 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  ✕
                </button>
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
                  className="w-full px-3 py-2 rounded-md bg-black/45 border border-white/15 text-[13px] text-white placeholder-white/40 focus:outline-none focus:border-white/50 font-sans"
                />
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full px-3 py-2 rounded-md bg-black/45 border border-white/15 text-[13px] text-white placeholder-white/40 focus:outline-none focus:border-white/50 font-sans"
                />
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp number"
                  className="w-full px-3 py-2 rounded-md bg-black/45 border border-white/15 text-[13px] text-white placeholder-white/40 focus:outline-none focus:border-white/50 font-sans"
                />
              </div>

              {errorMessage && (
                <p role="alert" className="font-mono text-[11px] text-[#FF8B4D]">
                  {errorMessage}
                </p>
              )}

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={handleDismissContact}
                  className="font-mono text-[10px] tracking-[0.14em] uppercase text-white/50 hover:text-white transition-colors cursor-pointer py-2"
                >
                  Maybe later
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-[#F1EEE7] text-[#151515] font-mono text-[11px] font-semibold tracking-[0.12em] uppercase hover:bg-white disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {isSubmitting ? 'Saving...' : 'Share Details'}
                </button>
              </div>
            </form>
          )}

          {stage === 'submitted' && (
            <div className="py-1 space-y-1">
              <span className="block font-mono text-[10px] tracking-[0.2em] uppercase text-[#FF8B4D]">
                [ SAVED ]
              </span>
              <p className="font-sans text-[13px] text-[#F1EEE7]">
                Thanks! Your details are saved and I&apos;ll reach out soon.
              </p>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default CookieConsentBanner;

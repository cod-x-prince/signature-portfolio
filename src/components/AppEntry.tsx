import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EASE_SHUTTER, defaultIntroConfig } from '@/lib/intro-state';
import { founderProfile } from '@/content/site';
import { IntroExperience } from '@/components/intro/IntroExperience';
import { EntryChoiceCurtain, type EntryChoice } from '@/components/intro/EntryChoiceCurtain';
import { PortfolioHome } from '@/components/PortfolioHome';
import { ShortfolioPageContent } from '@/components/shortfolio/ShortfolioPageContent';
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider';
import { AppErrorBoundary } from '@/components/shared/AppErrorBoundary';
import { CookieConsentBanner } from '@/components/shared/CookieConsentBanner';
import { ScrollProgressLine } from '@/components/shared/ScrollProgressLine';

type AppExperiencePhase =
  | 'ENTRY_GATE'
  | 'GATE_EXIT_CREATIFOLIO'
  | 'GATE_EXIT_SHORTFOLIO'
  | 'SHORTFOLIO_ACTIVE'
  | 'INTRO_AND_SHOWREEL'
  | 'HANDOFF'
  | 'HOMEPAGE_ACTIVE';

const GATE_COUPLED_DURATION_SEC = 0.95;
const SHORTFOLIO_TITLE = 'Parmbeer Singh — Shortfolio | Short-Form Video Editor for Founders';

const CRAWLER_UA_PATTERN =
  /bot|crawler|spider|slurp|facebookexternalhit|twitterbot|linkedinbot|slackbot|discordbot|whatsapp|contra|ahrefs|semrush|googlebot|bingbot|duckduckbot|petalbot|applebot/i;

function shouldBypassToHomepage(): { bypass: boolean; viaHash: boolean } {
  if (typeof window === 'undefined') return { bypass: false, viaHash: false };
  const hasHash = Boolean(window.location.hash && window.location.hash.length > 1);
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('skip-intro') === '1' || params.get('view') === 'portfolio') {
      return { bypass: true, viaHash: hasHash };
    }
  } catch {
    // Ignore malformed query strings
  }
  if (hasHash) {
    return { bypass: true, viaHash: true };
  }
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  return { bypass: CRAWLER_UA_PATTERN.test(ua), viaHash: false };
}

function shouldSkipGateToCreatifolio(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('experience') === 'creatifolio' || params.get('skip-gate') === '1';
  } catch {
    return false;
  }
}

export function AppEntry() {
  const [phase, setPhase] = useState<AppExperiencePhase>('ENTRY_GATE');
  const [isGateMounted, setIsGateMounted] = useState(true);
  const [isIntroMounted, setIsIntroMounted] = useState(false);
  const [suppressAutoHello, setSuppressAutoHello] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const shortfolioSettledRef = useRef(false);

  // Pre-decode Shortfolio's portrait in memory while the entry curtain is visible
  useEffect(() => {
    if (typeof window === 'undefined' || !isGateMounted) return;
    const img = new window.Image();
    img.src = founderProfile.portraitUrl;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  }, [isGateMounted]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const { bypass, viaHash } = shouldBypassToHomepage();
    if (bypass) {
      const rafId = window.requestAnimationFrame(() => {
        if (viaHash) setSuppressAutoHello(true);
        setPhase('HOMEPAGE_ACTIVE');
        setIsGateMounted(false);
        setIsIntroMounted(false);
      });
      return () => window.cancelAnimationFrame(rafId);
    }
    if (shouldSkipGateToCreatifolio()) {
      const rafId = window.requestAnimationFrame(() => {
        setPhase('INTRO_AND_SHOWREEL');
        setIsGateMounted(false);
        setIsIntroMounted(true);
      });
      return () => window.cancelAnimationFrame(rafId);
    }
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const isScrollable = phase === 'HOMEPAGE_ACTIVE' || phase === 'SHORTFOLIO_ACTIVE';
    document.body.style.overflow = isScrollable ? '' : 'hidden';

    return () => {
      document.body.style.overflow = '';
    };
  }, [phase]);

  const finishShortfolioPullUp = useCallback(() => {
    if (shortfolioSettledRef.current) return;
    shortfolioSettledRef.current = true;
    setIsGateMounted(false);
    setIsIntroMounted(false);
    setPhase('SHORTFOLIO_ACTIVE');
    if (typeof window !== 'undefined') {
      document.title = SHORTFOLIO_TITLE;
      try {
        window.history.pushState({ view: 'shortfolio' }, '', '/shortfolio');
      } catch {
        // Ignore history restrictions
      }
    }
  }, []);

  // Safety fallback if transitionend does not fire (e.g., background tab or reduced motion)
  useEffect(() => {
    if (phase !== 'GATE_EXIT_SHORTFOLIO') return;
    const delayMs = (prefersReducedMotion ? 250 : GATE_COUPLED_DURATION_SEC * 1000) + 80;
    const timer = window.setTimeout(finishShortfolioPullUp, delayMs);
    return () => window.clearTimeout(timer);
  }, [phase, prefersReducedMotion, finishShortfolioPullUp]);

  // Handle Browser Back/Forward cleanly after pushState('/shortfolio')
  useEffect(() => {
    if (phase !== 'SHORTFOLIO_ACTIVE' || typeof window === 'undefined') return;
    const onPopState = () => {
      if (window.location.pathname === '/') {
        shortfolioSettledRef.current = false;
        setIsIntroMounted(false);
        setIsGateMounted(true);
        setPhase('ENTRY_GATE');
        document.title = 'Parmbeer ^_^';
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [phase]);

  const handleEntryChoice = useCallback((choice: EntryChoice) => {
    if (choice === 'shortfolio') {
      shortfolioSettledRef.current = false;
      setPhase('GATE_EXIT_SHORTFOLIO');
    } else {
      setPhase('GATE_EXIT_CREATIFOLIO');
    }
  }, []);

  const handleCreatifolioSheetComplete = useCallback(
    (definition: unknown) => {
      const def =
        typeof definition === 'object' && definition !== null
          ? (definition as Record<string, unknown>)
          : null;
      const isArrival =
        def !== null && (prefersReducedMotion ? def.opacity === 1 : def.y === '0%');
      if (!isArrival || phase !== 'GATE_EXIT_CREATIFOLIO') return;

      setIsGateMounted(false);
      setIsIntroMounted(true);
      setPhase('INTRO_AND_SHOWREEL');
    },
    [phase, prefersReducedMotion]
  );

  const handleHandoffStart = useCallback(() => {
    setPhase('HANDOFF');
  }, []);

  const handleHandoffComplete = useCallback(() => {
    setPhase('HOMEPAGE_ACTIVE');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('hero-handoff-complete'));
      window.requestAnimationFrame(() => {
        setIsIntroMounted(false);
      });
    } else {
      setIsIntroMounted(false);
    }
  }, []);

  const handleComplete = useCallback(() => {
    setPhase('HOMEPAGE_ACTIVE');
    setIsIntroMounted(false);
  }, []);

  const isGateExiting =
    phase === 'GATE_EXIT_CREATIFOLIO' || phase === 'GATE_EXIT_SHORTFOLIO';
  const isHomeWaiting =
    phase === 'ENTRY_GATE' ||
    phase === 'GATE_EXIT_CREATIFOLIO' ||
    phase === 'GATE_EXIT_SHORTFOLIO' ||
    phase === 'INTRO_AND_SHOWREEL';
  const shouldRenderPreloadedShortfolio =
    phase === 'ENTRY_GATE' ||
    phase === 'GATE_EXIT_SHORTFOLIO' ||
    phase === 'SHORTFOLIO_ACTIVE';
  const isShortfolioActive = phase === 'SHORTFOLIO_ACTIVE';

  return (
    <AppErrorBoundary>
      <MotionConfig reducedMotion={prefersReducedMotion ? 'always' : 'never'}>
        {/* Creatifolio tree: unmounted completely once Shortfolio settles */}
        {!isShortfolioActive && (
          <SmoothScrollProvider>
            <main className="relative min-h-screen w-full bg-black">
              {isGateMounted && (
                <EntryChoiceCurtain
                  isExiting={isGateExiting}
                  onChoose={handleEntryChoice}
                  shouldReduceMotion={prefersReducedMotion}
                  durationSec={GATE_COUPLED_DURATION_SEC}
                />
              )}

              {phase === 'GATE_EXIT_CREATIFOLIO' && (
                <motion.div
                  key="gate-reveal-creatifolio"
                  aria-hidden="true"
                  initial={prefersReducedMotion ? { opacity: 0 } : { y: '100%' }}
                  animate={prefersReducedMotion ? { opacity: 1 } : { y: '0%' }}
                  transition={{
                    duration: prefersReducedMotion ? 0.25 : GATE_COUPLED_DURATION_SEC,
                    ease: EASE_SHUTTER,
                  }}
                  onAnimationComplete={handleCreatifolioSheetComplete}
                  style={{ willChange: 'transform, opacity' }}
                  className="fixed inset-0 z-[75] w-full h-[100dvh] bg-[#000000] border-t border-white/15"
                />
              )}

              {isIntroMounted && (
                <IntroExperience
                  onHandoffStart={handleHandoffStart}
                  onComplete={handleComplete}
                />
              )}

              <motion.div
                key="portfolio-home-container"
                id="portfolio-home-container"
                data-testid="portfolio-home-container"
                data-handoff-complete={phase === 'HOMEPAGE_ACTIVE' ? 'true' : 'false'}
                className={
                  phase === 'HOMEPAGE_ACTIVE'
                    ? 'relative z-20 w-full min-h-screen bg-[#000000]'
                    : 'fixed inset-0 z-20 w-full h-[100dvh] overflow-hidden bg-[#000000]'
                }
                initial={prefersReducedMotion ? { y: '0%', opacity: 0 } : { y: '100%', opacity: 1 }}
                animate={
                  isHomeWaiting
                    ? prefersReducedMotion
                      ? { y: '0%', opacity: 0 }
                      : { y: '100%', opacity: 1 }
                    : { y: '0%', opacity: 1 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0.55 : defaultIntroConfig.curtainDurationSec,
                  ease: EASE_SHUTTER,
                }}
                onAnimationComplete={(definition) => {
                  const def =
                    typeof definition === 'object' && definition !== null
                      ? (definition as Record<string, unknown>)
                      : null;
                  const isArrival =
                    def !== null &&
                    (prefersReducedMotion ? def.opacity === 1 : def.y === '0%');

                  if (isArrival && phase === 'HANDOFF') {
                    handleHandoffComplete();
                  }
                }}
                style={{
                  pointerEvents: isHomeWaiting ? 'none' : 'auto',
                  transform: phase === 'HOMEPAGE_ACTIVE' ? 'none' : undefined,
                  willChange: phase === 'HANDOFF' ? 'transform' : 'auto',
                }}
                transformTemplate={phase === 'HOMEPAGE_ACTIVE' ? () => 'none' : undefined}
              >
                <PortfolioHome
                  isHandoffComplete={phase === 'HOMEPAGE_ACTIVE'}
                  suppressAutoHello={suppressAutoHello}
                />
              </motion.div>

              {phase === 'HOMEPAGE_ACTIVE' && <ScrollProgressLine />}
              <CookieConsentBanner isReady={phase === 'HOMEPAGE_ACTIVE'} />
            </main>
          </SmoothScrollProvider>
        )}

        {/* Pre-painted real Shortfolio layer: keeps exact same tree position across ENTRY_GATE -> GATE_EXIT_SHORTFOLIO -> SHORTFOLIO_ACTIVE (zero remount) */}
        {shouldRenderPreloadedShortfolio && (
          <div
            aria-hidden={phase === 'ENTRY_GATE'}
            onTransitionEnd={(e) => {
              if (
                phase === 'GATE_EXIT_SHORTFOLIO' &&
                e.target === e.currentTarget &&
                e.propertyName === 'transform'
              ) {
                finishShortfolioPullUp();
              }
            }}
            className={
              isShortfolioActive
                ? 'relative z-20 w-full min-h-screen bg-[#FAF9F6]'
                : 'fixed inset-0 z-[75] w-full h-[100dvh] overflow-hidden bg-[#FAF9F6] border-t border-[#151515]/15'
            }
            style={
              isShortfolioActive
                ? { transform: 'none' }
                : {
                    transform:
                      phase === 'GATE_EXIT_SHORTFOLIO'
                        ? 'translate3d(0, 0, 0)'
                        : 'translate3d(0, 100%, 0)',
                    opacity: 1,
                    visibility: 'visible',
                    willChange: 'transform',
                    transition:
                      phase === 'GATE_EXIT_SHORTFOLIO'
                        ? `transform ${prefersReducedMotion ? 250 : GATE_COUPLED_DURATION_SEC * 1000}ms cubic-bezier(0.76, 0, 0.24, 1)`
                        : 'none',
                  }
            }
          >
            <ShortfolioPageContent active={isShortfolioActive} />
          </div>
        )}
      </MotionConfig>
    </AppErrorBoundary>
  );
}

export default AppEntry;

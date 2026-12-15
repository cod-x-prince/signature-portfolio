import React, { useState, useEffect, useCallback } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EASE_SHUTTER, defaultIntroConfig } from '@/lib/intro-state';
import { IntroExperience } from '@/components/intro/IntroExperience';
import { PortfolioHome } from '@/components/PortfolioHome';
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider';
import { AppErrorBoundary } from '@/components/shared/AppErrorBoundary';
import { CookieConsentBanner } from '@/components/shared/CookieConsentBanner';
import { ScrollProgressLine } from '@/components/shared/ScrollProgressLine';

type AppExperiencePhase = 'INTRO_AND_SHOWREEL' | 'HANDOFF' | 'HOMEPAGE_ACTIVE';

const CRAWLER_UA_PATTERN =
  /bot|crawler|spider|slurp|facebookexternalhit|twitterbot|linkedinbot|slackbot|discordbot|whatsapp|contra|ahrefs|semrush|googlebot|bingbot|duckduckbot|petalbot|applebot/i;

function shouldAutoBypassIntro(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('skip-intro') === '1' || params.get('view') === 'portfolio') {
      return true;
    }
  } catch {
    // Ignore malformed query strings
  }
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  return CRAWLER_UA_PATTERN.test(ua);
}

export function AppEntry() {
  const [phase, setPhase] = useState<AppExperiencePhase>('INTRO_AND_SHOWREEL');
  const [isIntroMounted, setIsIntroMounted] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!shouldAutoBypassIntro() || typeof window === 'undefined') return;
    const rafId = window.requestAnimationFrame(() => {
      setPhase('HOMEPAGE_ACTIVE');
      setIsIntroMounted(false);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (phase === 'INTRO_AND_SHOWREEL' || phase === 'HANDOFF') {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [phase]);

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

  return (
    <AppErrorBoundary>
      <MotionConfig reducedMotion={prefersReducedMotion ? 'always' : 'never'}>
        <SmoothScrollProvider>
          <main className="relative min-h-screen w-full bg-black">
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
                phase === 'HANDOFF'
                  ? 'fixed inset-0 z-20 w-full h-[100dvh] overflow-hidden bg-[#000000]'
                  : phase === 'INTRO_AND_SHOWREEL'
                    ? 'fixed inset-0 z-20 w-full h-[100dvh] overflow-hidden bg-[#000000]'
                    : 'relative z-20 w-full min-h-screen bg-[#000000]'
              }
              initial={prefersReducedMotion ? { y: '0%', opacity: 0 } : { y: '100%', opacity: 1 }}
              animate={
                phase === 'INTRO_AND_SHOWREEL'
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
                pointerEvents: phase === 'INTRO_AND_SHOWREEL' ? 'none' : 'auto',
                transform: phase === 'HOMEPAGE_ACTIVE' ? 'none' : undefined,
                willChange: phase === 'HANDOFF' ? 'transform' : 'auto',
              }}
              transformTemplate={phase === 'HOMEPAGE_ACTIVE' ? () => 'none' : undefined}
            >
              <PortfolioHome
                isHandoffComplete={phase === 'HOMEPAGE_ACTIVE'}
              />
            </motion.div>

            {phase === 'HOMEPAGE_ACTIVE' && <ScrollProgressLine />}
            <CookieConsentBanner isReady={phase === 'HOMEPAGE_ACTIVE'} />
          </main>
        </SmoothScrollProvider>
      </MotionConfig>
    </AppErrorBoundary>
  );
}

export default AppEntry;

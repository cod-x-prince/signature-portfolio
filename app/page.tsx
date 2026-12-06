'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EASE_SHUTTER, defaultIntroConfig } from '@/lib/intro-state';
import { IntroExperience } from '@/components/intro/IntroExperience';
import { PortfolioHome } from '@/components/PortfolioHome';
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider';

type AppExperiencePhase = 'INTRO_AND_SHOWREEL' | 'HANDOFF' | 'HOMEPAGE_ACTIVE';

export default function HomePage() {
  const [phase, setPhase] = useState<AppExperiencePhase>('INTRO_AND_SHOWREEL');
  const [isIntroMounted, setIsIntroMounted] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  // Strict scroll lock while intro and handoff are active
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

  // Triggered when Skip Intro is clicked or showreel video ends
  const handleHandoffStart = useCallback(() => {
    setPhase('HANDOFF');
  }, []);

  // Triggered when PortfolioHome completes its upward shutter transition (1.2s default)
  // Decoupled via requestAnimationFrame so unmounting IntroExperience does not collide with arrival frame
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

  // Legacy fallback if onHandoffStart is bypassed
  const handleComplete = useCallback(() => {
    setPhase('HOMEPAGE_ACTIVE');
    setIsIntroMounted(false);
  }, []);

  const isHomepageMounted = phase === 'HANDOFF' || phase === 'HOMEPAGE_ACTIVE';

  return (
    <MotionConfig reducedMotion={prefersReducedMotion ? 'always' : 'never'}>
      <SmoothScrollProvider>
        <main className="relative min-h-screen w-full bg-black">
          {/* Layer 1: Cinematic Intro & Showreel Underlay (Stationary at z-10 during handoff) */}
          {isIntroMounted && (
            <IntroExperience
              onHandoffStart={handleHandoffStart}
              onComplete={handleComplete}
            />
          )}

          {/* Layer 2: YOU × ME Hero Experience + Selected Work (Fixed bottom-to-top shutter cover-up over showreel) */}
          {isHomepageMounted && (
            <motion.div
              key="portfolio-home-container"
              id="portfolio-home-container"
              data-testid="portfolio-home-container"
              data-handoff-complete={phase === 'HOMEPAGE_ACTIVE' ? 'true' : 'false'}
              className={
                phase === 'HANDOFF'
                  ? 'fixed inset-0 z-20 w-full h-[100dvh] overflow-hidden bg-[#000000] shadow-[0_-24px_60px_rgba(0,0,0,0.85)]'
                  : 'relative z-20 w-full min-h-screen bg-[#000000]'
              }
              initial={prefersReducedMotion ? { y: '0%', opacity: 0 } : { y: '100%', opacity: 1 }}
              animate={{ y: '0%', opacity: 1 }}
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
                transform: phase === 'HOMEPAGE_ACTIVE' ? 'none' : undefined,
                willChange: phase === 'HANDOFF' ? 'transform' : 'auto',
              }}
              transformTemplate={phase === 'HOMEPAGE_ACTIVE' ? () => 'none' : undefined}
            >
              <PortfolioHome
                isHandoffComplete={phase === 'HOMEPAGE_ACTIVE'}
              />
            </motion.div>
          )}
        </main>
      </SmoothScrollProvider>
    </MotionConfig>
  );
}

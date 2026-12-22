"use client";

import React, { Suspense, lazy, useRef, useState, useEffect, useCallback } from 'react';
import { useInView, motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useIsClient } from '@/hooks/useIsClient';

const PatternWaves = lazy(() => import('@/components/backgrounds/PatternWaves'));
import { YouMeIntersectionDesktop } from './YouMeIntersectionDesktop';
import { YouMeIntersectionMobile } from './YouMeIntersectionMobile';
import { LiquidEditorialCta } from '@/components/shared/LiquidEditorialCta';
import {
  YOU_STRENGTHS,
  ME_CONTRIBUTIONS,
  INTERSECTION_OUTCOMES,
  type AnimationPhase,
} from './types';
import styles from './YouMeHero.module.css';

export interface YouMeHeroProps {
  isHandoffComplete?: boolean;
}

/**
 * Hero Venn diagram centerpiece illustrating how founder craft meets client strengths
 * over an interactive WebGL wave field (`PatternWaves`).
 */
export const YouMeHero: React.FC<YouMeHeroProps> = ({
  isHandoffComplete = true,
}) => {
  // Deterministic initial phase: starts in 'forward' so SSR and frame 0 render the opening state
  const [phase, setPhase] = useState<AnimationPhase>('forward');
  const [hasCtaRevealed, setHasCtaRevealed] = useState<boolean>(false);
  const sectionRef = useRef<HTMLElement>(null);
  const timerIdsRef = useRef<NodeJS.Timeout[]>([]);
  const prefersReducedMotion = useReducedMotion();
  const isClient = useIsClient();
  const isReducedRef = useRef<boolean>(false);
  const runCycleRef = useRef<() => void>(() => {});

  // Viewport intersection observer: runs cycle while visible in viewport
  const isInView = useInView(sectionRef, { amount: 0.25 });

  const clearAllTimers = useCallback(() => {
    timerIdsRef.current.forEach((id) => clearTimeout(id));
    timerIdsRef.current = [];
  }, []);

  const runCycle = useCallback(() => {
    clearAllTimers();
    if (isReducedRef.current) {
      setPhase('reduced');
      return;
    }

    setPhase('forward');

    // Forward duration: 13.9s (8.4s reveal + 5.5s stationary resting hold with CTA)
    const resetTimer = setTimeout(() => {
      setPhase('resetting');

      // Controlled reset duration: 1.8s -> Total cycle repeat: 15.7s
      const restartTimer = setTimeout(() => {
        runCycleRef.current();
      }, 1800);
      timerIdsRef.current.push(restartTimer);
    }, 13900);

    timerIdsRef.current.push(resetTimer);
  }, [clearAllTimers]);

  // Keep imperative callback ref fresh outside render
  useEffect(() => {
    runCycleRef.current = runCycle;
  }, [runCycle]);

  // Reduced motion preference & document visibility handling
  useEffect(() => {
    isReducedRef.current = prefersReducedMotion;

    if (prefersReducedMotion) {
      clearAllTimers();
      return;
    }

    // Document visibility handling: pause timers when hidden, resume when visible
    const handleVisibility = () => {
      if (document.hidden) {
        clearAllTimers();
      } else if (isInView) {
        runCycle();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      clearAllTimers();
    };
  }, [prefersReducedMotion, isInView, runCycle, clearAllTimers]);

  // Viewport lifecycle: start when in view, pause when scrolled out of view
  useEffect(() => {
    if (prefersReducedMotion) return;

    if (isInView && !document.hidden) {
      runCycle();
    } else {
      clearAllTimers();
    }

    return () => {
      clearAllTimers();
    };
  }, [prefersReducedMotion, isInView, runCycle, clearAllTimers]);

  const effectivePhase: AnimationPhase = prefersReducedMotion ? 'reduced' : phase;

  return (
    <section
      ref={sectionRef}
      className={styles.sectionWrapper}
      aria-label="The YOU × ME Creative Partnership Intersection"
      suppressHydrationWarning
    >
      {/* PatternWaves Interactive WebGL Background — deferred until handoff cover-up settles */}
      <div className={styles.wavesBackground} aria-hidden="true">
        {isClient && isHandoffComplete && (
          <Suspense fallback={null}>
            <PatternWaves
              preset="silk"
              color="#ffffff"
              backgroundColor="#09090C"
              fade="edges"
              interactive
              cursorSize={50}
              cursorStrength={0.6}
              speed={0.12}
              direction={0}
              paused={effectivePhase === 'reduced'}
              opacity={0.65}
            />
          </Suspense>
        )}
      </div>

      {/* Screen reader & crawler semantic narrative summary (WCAG AA & SEO) */}
      <div className="sr-only">
        <h1>
          Parmbeer Singh — Short-Form Video Editor for Founders, CEOs, Coaches, Podcasters &amp; Creators
        </h1>
        <h2>The YOU × ME Creative Partnership Intersection</h2>
        <p>
          I help founders, entrepreneurs, CEOs, coaches, consultants, podcasters, and content creators turn raw footage into high-retention Reels, YouTube Shorts, storytelling edits, and performance ad creatives using DaVinci Resolve and Cavalry.
        </p>
        <section aria-label="What You Bring">
          <h3>YOU</h3>
          <ul>
            {YOU_STRENGTHS.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
        <section aria-label="What I Contribute">
          <h3>ME</h3>
          <ul>
            {ME_CONTRIBUTIONS.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
        <section aria-label="What We Build Together">
          <h3>THE INTERSECTION</h3>
          <ul>
            {INTERSECTION_OUTCOMES.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </section>
      </div>

      <div className={styles.canvasContainer}>
        {/* Desktop Intersection Canvas (≥ 768px) */}
        <YouMeIntersectionDesktop phase={effectivePhase} />

        {/* Mobile Intersection Canvas (< 768px) */}
        <YouMeIntersectionMobile phase={effectivePhase} />

        {/* Fluid Liquid-Wipe Editorial Booking CTA (Reveals once in Phase 08, then stays visible) */}
        <motion.div
          className={styles.ctaRow}
          initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          animate={
            prefersReducedMotion || hasCtaRevealed || effectivePhase === 'forward'
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 10 }
          }
          transition={
            prefersReducedMotion || hasCtaRevealed
              ? { duration: 0 }
              : {
                  delay: 8.0,
                  duration: 0.4,
                  ease: [0.16, 1, 0.3, 1],
                }
          }
          onAnimationComplete={() => {
            if (!hasCtaRevealed) {
              setHasCtaRevealed(true);
            }
          }}
        >
          <LiquidEditorialCta />
        </motion.div>
      </div>
    </section>
  );
};

export default YouMeHero;

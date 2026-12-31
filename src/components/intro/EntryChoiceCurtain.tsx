'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { EASE_SHUTTER } from '@/lib/intro-state';
import { LiquidEditorialCta } from '@/components/shared/LiquidEditorialCta';

export type EntryChoice = 'shortfolio' | 'creatifolio';

const AUTO_SELECT_SECONDS = 5;

interface EntryChoiceCurtainProps {
  isExiting: boolean;
  onChoose: (choice: EntryChoice) => void;
  shouldReduceMotion: boolean;
  durationSec?: number;
}

/**
 * Full-viewport static black sheet on `/`.
 * Question stays centered; only the two options slide in from off-screen left/right
 * (no opacity fade), then the sheet retracts upward when a choice is clicked.
 */
export const EntryChoiceCurtain: React.FC<EntryChoiceCurtainProps> = ({
  isExiting,
  onChoose,
  shouldReduceMotion,
  durationSec = 0.95,
}) => {
  const exitDuration = shouldReduceMotion ? 0.25 : durationSec;
  const [secondsLeft, setSecondsLeft] = useState(AUTO_SELECT_SECONDS);
  const hasChosenRef = useRef(false);

  const handleSelect = (choice: EntryChoice) => {
    if (hasChosenRef.current || isExiting) return;
    hasChosenRef.current = true;
    onChoose(choice);
  };

  useEffect(() => {
    if (isExiting) {
      hasChosenRef.current = true;
      return;
    }

    hasChosenRef.current = false;

    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    const timeoutId = window.setTimeout(() => {
      if (!hasChosenRef.current) {
        hasChosenRef.current = true;
        onChoose('shortfolio');
      }
    }, AUTO_SELECT_SECONDS * 1000);

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(timeoutId);
    };
  }, [isExiting, onChoose]);

  const prefetchShortfolio = () => {
    if (typeof document === 'undefined') return;
    if (document.querySelector('link[data-prefetch-shortfolio]')) return;
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = '/shortfolio';
    link.setAttribute('data-prefetch-shortfolio', '1');
    document.head.appendChild(link);
  };

  return (
    <motion.div
      key="entry-choice-curtain"
      role="region"
      aria-label="Choose how to explore Parmbeer Singh's portfolio"
      data-testid="entry-choice-curtain"
      initial={false}
      animate={
        isExiting
          ? shouldReduceMotion
            ? { opacity: 0 }
            : { y: '-100%' }
          : shouldReduceMotion
            ? { opacity: 1 }
            : { y: '0%' }
      }
      transition={{
        duration: exitDuration,
        ease: EASE_SHUTTER,
      }}
      style={{ willChange: isExiting ? 'transform, opacity' : 'auto' }}
      className="fixed inset-0 z-[80] w-full h-[100dvh] bg-[#09090C] text-[#FAF9F6] flex flex-col items-center justify-center overflow-hidden select-none border-b border-white/15 px-5 sm:px-8 lg:px-12"
    >
      <div className="w-full max-w-[1100px] mx-auto flex flex-col items-center text-center gap-10 sm:gap-12">
        <h1 className="font-sans font-bold text-[clamp(2.1rem,5.2vw,4.5rem)] leading-[1.02] tracking-[-0.03em] text-[#FAF9F6]">
          What are you looking for ?
        </h1>

        {/* Options slide in from outside the viewport (left & right) with no opacity fade */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
          <motion.div
            initial={shouldReduceMotion ? { x: 0 } : { x: '-100vw' }}
            animate={{ x: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.75,
              delay: shouldReduceMotion ? 0 : 0.1,
              ease: EASE_SHUTTER,
            }}
            style={{ willChange: 'transform' }}
            onPointerEnter={prefetchShortfolio}
          >
            <LiquidEditorialCta
              testId="entry-choose-shortfolio"
              label="Video Editor (30 sec)"
              surface="dark"
              disabled={isExiting}
              onClick={() => handleSelect('shortfolio')}
              srContext="opens Shortfolio resume and reels"
            />
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? { x: 0 } : { x: '100vw' }}
            animate={{ x: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.75,
              delay: shouldReduceMotion ? 0 : 0.25,
              ease: EASE_SHUTTER,
            }}
            style={{ willChange: 'transform' }}
          >
            <LiquidEditorialCta
              testId="entry-choose-creatifolio"
              label="Creative Partner (5 min)"
              surface="dark"
              disabled={isExiting}
              onClick={() => handleSelect('creatifolio')}
              srContext="opens full interactive Creatifolio"
            />
          </motion.div>
        </div>

        <p
          aria-live="polite"
          className="font-mono text-[10.5px] tracking-[0.18em] uppercase text-[#FAF9F6]/45 tabular-nums m-0"
        >
          Auto-opening Shortfolio in {secondsLeft}s
        </p>
      </div>
    </motion.div>
  );
};

export default EntryChoiceCurtain;

'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE_SHUTTER } from '@/lib/intro-state';

interface MultilingualGreetingWipeProps {
  greetings: readonly string[];
  isActive: boolean;
  shouldReduceMotion?: boolean;
  intervalMs?: number;
  itemsPerWipe?: number;
  variant?: 'compact' | 'hero';
  className?: string;
}

/**
 * Loops through global greetings in batches of 4-5 per beat
 * using a slow, unhurried horizontal clip-path wipe.
 */
export const MultilingualGreetingWipe: React.FC<MultilingualGreetingWipeProps> = ({
  greetings,
  isActive,
  shouldReduceMotion = false,
  intervalMs = 4800,
  itemsPerWipe = 5,
  variant = 'hero',
  className = '',
}) => {
  const batches = useMemo(() => {
    const size = Math.max(1, itemsPerWipe);
    const groups: string[][] = [];
    for (let i = 0; i < greetings.length; i += size) {
      groups.push(greetings.slice(i, i + size));
    }
    return groups.length > 0 ? groups : [['Hello']];
  }, [greetings, itemsPerWipe]);

  const [batchIndex, setBatchIndex] = useState(0);

  useEffect(() => {
    if (!isActive || shouldReduceMotion || batches.length <= 1) return;

    const timer = setInterval(() => {
      setBatchIndex((prev) => (prev + 1) % batches.length);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isActive, shouldReduceMotion, batches.length, intervalMs]);

  const activeBatchIndex = isActive ? batchIndex : 0;
  const currentBatch = batches[activeBatchIndex] ?? batches[0];
  const isHero = variant === 'hero';

  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden select-none ${
        isHero
          ? 'text-[clamp(1.08rem,1.55vw,1.65rem)] leading-[1.45] tracking-[0.005em] min-h-[1.6em] py-1 flex items-center justify-start lg:justify-center'
          : 'text-[13px] min-h-[1.5em] inline-flex items-center'
      } ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`batch-${activeBatchIndex}`}
          initial={
            shouldReduceMotion
              ? { opacity: 0 }
              : { clipPath: 'inset(0 100% 0 0)', opacity: 0.15 }
          }
          animate={
            shouldReduceMotion
              ? { opacity: 1 }
              : { clipPath: 'inset(0 0% 0 0)', opacity: 1 }
          }
          exit={
            shouldReduceMotion
              ? { opacity: 0 }
              : { clipPath: 'inset(0 0 0 100%)', opacity: 0.15 }
          }
          transition={{
            duration: shouldReduceMotion ? 0.15 : 0.95,
            ease: EASE_SHUTTER,
          }}
          className={`flex flex-wrap items-center ${
            isHero
              ? 'justify-start lg:justify-center gap-x-3 sm:gap-x-5 lg:gap-x-7 gap-y-1 font-sans font-medium text-text-charcoal'
              : 'gap-x-2.5 font-sans font-medium text-text-charcoal'
          }`}
        >
          {currentBatch.map((word, idx) => (
            <React.Fragment key={`${activeBatchIndex}-${word}`}>
              <span dir="auto" className="whitespace-nowrap">
                {word}
              </span>
              {idx < currentBatch.length - 1 && (
                <span className="text-text-charcoal/35 select-none" aria-hidden="true">
                  ·
                </span>
              )}
            </React.Fragment>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default MultilingualGreetingWipe;

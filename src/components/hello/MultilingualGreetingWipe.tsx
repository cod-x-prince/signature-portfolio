'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useMotionTemplate, useMotionValue, useTransform } from 'framer-motion';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface MultilingualGreetingWipeProps {
  greetings: readonly string[];
  isActive: boolean;
  shouldReduceMotion?: boolean;
  intervalMs?: number;
  wipeDurationMs?: number;
  itemsPerWipe?: number;
  variant?: 'compact' | 'hero';
  className?: string;
}

const GreetingBatchRow: React.FC<{
  words: string[];
  isHero: boolean;
}> = ({ words, isHero }) => (
  <div
    className={`flex flex-wrap items-center w-full ${
      isHero
        ? 'justify-start lg:justify-center gap-x-3 sm:gap-x-5 lg:gap-x-7 gap-y-1 font-sans font-medium text-text-charcoal'
        : 'gap-x-2.5 font-sans font-medium text-text-charcoal'
    }`}
  >
    {words.map((word, idx) => (
      <React.Fragment key={`${idx}-${word}`}>
        <span dir="auto" className="whitespace-nowrap">
          {word}
        </span>
        {idx < words.length - 1 && (
          <span className="text-text-charcoal/35 select-none" aria-hidden="true">
            ·
          </span>
        )}
      </React.Fragment>
    ))}
  </div>
);

/**
 * Loops through global greetings by running a slow linear wipe directly between
 * two stacked lines, with a crisp vertical bar riding the cut seam.
 */
export const MultilingualGreetingWipe: React.FC<MultilingualGreetingWipeProps> = ({
  greetings,
  isActive,
  shouldReduceMotion = false,
  intervalMs = 4800,
  wipeDurationMs = 2600,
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
  const progress = useMotionValue(0);
  const wipeControlsRef = useRef<ReturnType<typeof animate> | null>(null);

  // Outgoing line hides left-to-right; incoming line reveals left-to-right at the exact same seam
  const outgoingClip = useTransform(progress, (v) => `inset(0% 0% 0% ${(v * 100).toFixed(3)}%)`);
  const incomingClip = useTransform(
    progress,
    (v) => `inset(0% ${(100 - v * 100).toFixed(3)}% 0% 0%)`
  );
  const barLeftPct = useTransform(progress, (v) => (v * 100).toFixed(3));
  const barLeft = useMotionTemplate`${barLeftPct}%`;
  const barOpacity = useTransform(progress, [0, 0.04, 0.96, 1], [0, 1, 1, 0]);

  // Reset progress synchronously before paint when batchIndex advances so
  // outgoing/incoming layers swap in the exact same frame with zero flicker.
  useIsomorphicLayoutEffect(() => {
    progress.set(0);
  }, [batchIndex, progress]);

  useEffect(() => {
    if (!isActive || shouldReduceMotion || batches.length <= 1) {
      wipeControlsRef.current?.stop();
      wipeControlsRef.current = null;
      progress.set(0);
      return;
    }

    let cancelled = false;
    const holdDurationMs = Math.max(600, intervalMs - wipeDurationMs);

    const holdTimer = setTimeout(() => {
      if (cancelled) return;
      progress.set(0);
      wipeControlsRef.current = animate(progress, 1, {
        duration: wipeDurationMs / 1000,
        ease: 'linear',
        onComplete: () => {
          if (cancelled) return;
          setBatchIndex((prev) => (prev + 1) % batches.length);
        },
      });
    }, holdDurationMs);

    return () => {
      cancelled = true;
      clearTimeout(holdTimer);
      wipeControlsRef.current?.stop();
      wipeControlsRef.current = null;
    };
  }, [isActive, shouldReduceMotion, batches.length, batchIndex, intervalMs, wipeDurationMs, progress]);

  const activeIndex = isActive && !shouldReduceMotion ? batchIndex : 0;
  const nextIndex = (activeIndex + 1) % batches.length;
  const currentBatch = batches[activeIndex] ?? batches[0];
  const nextBatch = batches[nextIndex] ?? batches[0];
  const isHero = variant === 'hero';

  return (
    <div
      aria-hidden="true"
      dir="ltr"
      className={`relative w-full overflow-hidden select-none ${
        isHero
          ? 'text-[clamp(1.08rem,1.55vw,1.65rem)] leading-[1.45] tracking-[0.005em] min-h-[1.6em] py-1 flex items-center justify-start lg:justify-center'
          : 'text-[13px] min-h-[1.5em] inline-flex items-center'
      } ${className}`}
    >
      {shouldReduceMotion || batches.length <= 1 ? (
        <GreetingBatchRow words={currentBatch} isHero={isHero} />
      ) : (
        <div className="relative w-full grid grid-cols-1 grid-rows-1 items-center">
          {/* Outgoing line: clipped away from the left as the bar sweeps right */}
          <motion.div
            style={{ clipPath: outgoingClip }}
            className="col-start-1 row-start-1 w-full will-change-[clip-path]"
          >
            <GreetingBatchRow words={currentBatch} isHero={isHero} />
          </motion.div>

          {/* Incoming line: revealed from the left behind the exact same seam */}
          <motion.div
            style={{ clipPath: incomingClip }}
            className="col-start-1 row-start-1 w-full will-change-[clip-path]"
          >
            <GreetingBatchRow words={nextBatch} isHero={isHero} />
          </motion.div>

          {/* Vertical seam bar covering the harsh cut between outgoing and incoming lines */}
          <motion.span
            aria-hidden="true"
            style={{ left: barLeft, opacity: barOpacity }}
            className="pointer-events-none absolute top-[6%] bottom-[6%] z-10 w-[2.5px] -translate-x-1/2 rounded-full bg-text-charcoal shadow-[0_0_6px_rgba(241,238,231,0.9)] will-change-[left,opacity]"
          />
        </div>
      )}
    </div>
  );
};

export default MultilingualGreetingWipe;

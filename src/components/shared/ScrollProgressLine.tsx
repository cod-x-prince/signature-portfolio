"use client";

import React, { useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * Fixed top scroll-completion line with a dark-blue 0–100% counter sitting
 * directly in front of the line head on the exact same horizontal axis.
 */
export const ScrollProgressLine: React.FC = () => {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });
  const activeProgress = shouldReduceMotion ? scrollYProgress : smoothProgress;

  // Reserve up to ~32px at 100% so the counter stays in front of the line head inside the viewport
  const lineWidth = useTransform(
    activeProgress,
    (v) => `calc(${(v * 100).toFixed(3)}% - ${(v * 32).toFixed(2)}px)`
  );

  const [percent, setPercent] = useState<number>(0);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const next = Math.min(100, Math.max(0, Math.round(latest * 100)));
    setPercent((prev) => (prev === next ? prev : next));
  });

  return (
    <div
      aria-hidden="true"
      data-testid="scroll-progress-line"
      className="fixed top-0 left-0 right-0 z-[60] h-[9px] flex items-center pointer-events-none select-none mix-blend-difference"
    >
      <motion.div
        style={{ width: lineWidth }}
        className="h-[9px] shrink-0 bg-white"
      />
      <span
        data-testid="scroll-progress-counter"
        className="pl-1 font-mono text-[9px] font-semibold leading-none tracking-[0.04em] tabular-nums text-white shrink-0"
      >
        {percent}%
      </span>
    </div>
  );
};

export default ScrollProgressLine;

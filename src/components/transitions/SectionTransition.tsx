"use client";

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export type SectionTransitionVariant = 'hero' | 'curtain' | 'footer';

interface SectionTransitionProps {
  children: React.ReactNode;
  variant?: SectionTransitionVariant;
  surfaceClassName?: string;
  className?: string;
}

/**
 * Unified scroll choreography connecting Hero -> Work -> How I Work -> Footer.
 * Drives pure GPU transforms (scale, translateY, opacity) from the smoothed
 * document scrollY curve with a flat dwell plateau so interactive section
 * content sits completely steady while in active view.
 */
export const SectionTransition: React.FC<SectionTransitionProps> = ({
  children,
  variant = 'curtain',
  surfaceClassName = '',
  className = '',
}) => {
  const outerRef = useRef<HTMLDivElement>(null);
  const prefersReducedParam = useReducedMotion();
  const isReducedMotion = Boolean(prefersReducedParam);

  // Progress span covering entry at bottom to full exit past top (Hero starts anchored at start)
  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset:
      variant === 'hero'
        ? ['start start', 'end start']
        : variant === 'footer'
        ? ['start end', 'end end']
        : ['start end', 'end start'],
  });

  // Hero: anchored cleanly from 0..0.35, then recedes gently as Work rises over it
  const heroScale = useTransform(scrollYProgress, [0, 0.35, 1], [1, 1, 0.965]);
  const heroY = useTransform(scrollYProgress, [0, 0.35, 1], [0, 0, 48]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.45, 1], [1, 1, 0.42]);

  // Content sections: weighted rising entrance -> completely flat dwell -> gentle depth exit
  const curtainScale = useTransform(scrollYProgress, [0, 0.28, 0.72, 1], [0.974, 1, 1, 0.968]);
  const curtainY = useTransform(scrollYProgress, [0, 0.28, 0.72, 1], [42, 0, 0, 40]);
  const curtainOpacity = useTransform(scrollYProgress, [0, 0.24, 0.76, 1], [0.85, 1, 1, 0.5]);

  // Footer: rises softly from recessed offset into full rest
  const footerScale = useTransform(scrollYProgress, [0, 0.85], [0.982, 1]);
  const footerY = useTransform(scrollYProgress, [0, 0.85], [34, 0]);
  const footerOpacity = useTransform(scrollYProgress, [0, 0.75], [0.65, 1]);

  const motionStyle = isReducedMotion
    ? undefined
    : variant === 'hero'
    ? { scale: heroScale, y: heroY, opacity: heroOpacity }
    : variant === 'footer'
    ? { scale: footerScale, y: footerY, opacity: footerOpacity }
    : { scale: curtainScale, y: curtainY, opacity: curtainOpacity };

  return (
    <div
      ref={outerRef}
      className={`relative w-full overflow-x-clip ${surfaceClassName} ${className}`}
    >
      <motion.div
        style={motionStyle}
        className="w-full will-change-transform origin-center"
      >
        {children}
      </motion.div>
    </div>
  );
};

export default SectionTransition;

"use client";

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { siteConfig } from '@/content/site';
import { PositionEnvironment } from '../spatial/PositionEnvironment';
import { OrganicDotOrb } from '@/components/ui/OrganicDotOrb';

export const PositioningStatement: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  // Spatial Decompression Arrival:
  // Pure negative space environment where the quote approaches calmly (+18px -> 0px -> -12px)
  // as the philosophical climax before resolving into the contact world.
  const quoteY = useTransform(scrollYProgress, [0, 0.5, 1], [18, 0, -12]);
  const quoteScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.985, 1.0, 1.008]);
  const quoteOpacity = useTransform(scrollYProgress, [0, 0.25, 0.8, 1], [0.75, 1.0, 1.0, 0.70]);

  // Supporting promise moves slightly slower (+12px -> 0px -> -8px) for subtle focal separation
  const supportingY = useTransform(scrollYProgress, [0, 0.5, 1], [12, 0, -8]);
  const supportingScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.995, 1.0, 1.005]);
  const supportingOpacity = useTransform(scrollYProgress, [0, 0.25, 0.8, 1], [0.60, 0.85, 0.85, 0.60]);

  return (
    <div
      ref={containerRef}
      id="about"
      aria-label="Positioning & Worldview"
      className="relative w-full lg:w-[100vw] lg:min-w-[100vw] min-h-[85vh] flex flex-col justify-center world-soft-white bg-off-white text-charcoal px-6 py-28 md:py-36 lg:py-32 md:px-16 overflow-visible flex-shrink-0 transition-colors duration-500"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Deep Negative-Space Arrival Environment (Layer 1) */}
      <PositionEnvironment scrollYProgress={scrollYProgress} containerRef={containerRef} />

      {/* Main Section Content Layer (Layer 2) */}
      <div className="relative z-10 mx-auto max-w-5xl lg:pr-14 xl:pr-20 space-y-12">
        {/* Section Indicator */}
        <motion.div
          style={shouldReduceMotion ? {} : { opacity: supportingOpacity }}
          className="flex items-center justify-between font-sans text-xs text-[#1A1A1A]/50 tracking-widest uppercase"
        >
          <div className="flex items-center gap-3">
            <span>05 POSITIONING & PROMISE</span>
            <OrganicDotOrb variant="micro" className="opacity-70" />
          </div>
          <span>THE RELATIONSHIP</span>
        </motion.div>

        {/* Primary Positioning Quote — Climax of Relationship Philosophy */}
        <motion.div
          style={
            shouldReduceMotion
              ? {}
              : {
                  y: quoteY,
                  opacity: quoteOpacity,
                  scale: quoteScale,
                }
          }
          className="space-y-6"
        >
          <h2 className="font-serif italic text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-[1.18] text-[#1A1A1A] font-normal max-w-4xl tracking-tight">
            “I want to become the person clients think with, not just the person they work with.”
          </h2>
        </motion.div>

        {/* Supporting Promise Statement */}
        <motion.div
          style={
            shouldReduceMotion
              ? {}
              : {
                  y: supportingY,
                  opacity: supportingOpacity,
                  scale: supportingScale,
                }
          }
          className="max-w-3xl pt-2"
        >
          <p className="font-sans text-base sm:text-lg md:text-xl text-[#1A1A1A]/75 leading-relaxed font-normal">
            {siteConfig.promise}
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default PositioningStatement;

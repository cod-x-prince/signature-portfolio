"use client";

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

export const HeroWorkTransition: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Measure the scroll progress across the Hero -> Work transition threshold
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  // Phase 1 & 2: Photographic Exposure Drop & Organic Darkening
  const exposureOpacity = useTransform(
    scrollYProgress,
    [0.1, 0.45, 0.8, 1],
    [0, 0.65, 0.98, 1]
  );

  // Phase 3: Film Transport Horizontal Playhead Sweep
  const playheadScaleX = useTransform(
    scrollYProgress,
    [0.2, 0.5, 0.8],
    [0.15, 1.0, 0.2]
  );

  const playheadOpacity = useTransform(
    scrollYProgress,
    [0.2, 0.48, 0.52, 0.8],
    [0, 0.9, 0.9, 0]
  );

  const textOpacity = useTransform(
    scrollYProgress,
    [0.25, 0.5, 0.75],
    [0, 0.6, 0]
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative w-full h-[18vh] md:h-[22vh] -my-[9vh] md:-my-[11vh] z-20 pointer-events-none overflow-hidden select-none"
    >
      {/* Organic Darkening & Exposure Gradient Field */}
      <motion.div
        style={shouldReduceMotion ? { opacity: 1 } : { opacity: exposureOpacity }}
        className="absolute inset-0 bg-gradient-to-b from-off-white/0 via-charcoal/80 to-charcoal will-change-opacity"
      />

      {/* Shutter / Film Transport Hairline & Signature Accent Playhead Line */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {/* Subtle Editorial Phase Annotation (CAPTURE → ARCHIVE) */}
        <motion.div
          style={shouldReduceMotion ? { opacity: 0 } : { opacity: textOpacity }}
          className="mb-2 font-mono text-[9px] uppercase tracking-[0.3em] text-[#F1EEE7]/50 flex items-center gap-3"
        >
          <span>EXPOSURE</span>
          <span className="w-1 h-1 rounded-full bg-[#8C8D45]" />
          <span>TRANSPORT</span>
        </motion.div>

        {/* Central Transport Hairline with Accent Core */}
        <div className="relative w-full max-w-5xl px-6 md:px-12 flex items-center justify-center">
          <motion.div
            style={
              shouldReduceMotion
                ? { opacity: 0 }
                : {
                    scaleX: playheadScaleX,
                    opacity: playheadOpacity,
                  }
            }
            className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#8C8D45] to-transparent origin-center will-change-transform"
          />

          {/* Micro Accent Playhead Glow Center */}
          <motion.div
            style={
              shouldReduceMotion
                ? { opacity: 0 }
                : {
                    opacity: playheadOpacity,
                  }
            }
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#8C8D45] shadow-[0_0_8px_rgba(140,141,69,0.7)] pointer-events-none"
          />
        </div>
      </div>
    </div>
  );
};

export default HeroWorkTransition;

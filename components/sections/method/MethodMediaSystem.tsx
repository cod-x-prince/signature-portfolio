"use client";

import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { METHOD_STEPS, type MethodStep } from '@/content/methodData';
import type { MethodMediaSystemProps } from './types';

// Cinematic heavy/spatial media transition: cubic-bezier(0.22, 1, 0.36, 1), 420ms
const MEDIA_TRANSITION = {
  duration: 0.42,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const MethodMediaSystem: React.FC<MethodMediaSystemProps> = ({
  activeStep,
  direction,
  steps = METHOD_STEPS,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();
  const currentStep = steps[activeStep] || steps[0];
  const videoRef = useRef<HTMLVideoElement>(null);

  // Performance lifecycle: Only active video plays
  useEffect(() => {
    if (videoRef.current && currentStep.media.type === 'video') {
      videoRef.current.play().catch(() => {
        // Autoplay may be blocked by browser policy
      });
    }
  }, [activeStep, currentStep.media.type]);

  const variants = {
    initial: (dir: number) => ({
      opacity: 0,
      y: shouldReduceMotion ? 0 : dir > 0 ? 18 : -18,
      scale: shouldReduceMotion ? 1 : 0.99,
    }),
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: shouldReduceMotion ? { duration: 0.15 } : MEDIA_TRANSITION,
    },
    exit: (dir: number) => ({
      opacity: 0,
      y: shouldReduceMotion ? 0 : dir > 0 ? -14 : 14,
      scale: shouldReduceMotion ? 1 : 0.99,
      transition: shouldReduceMotion ? { duration: 0.12 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
    }),
  };

  return (
    <div
      className={`relative w-full max-w-none lg:max-w-[760px] xl:max-w-[840px] 2xl:max-w-[900px] flex flex-col justify-center select-none ${className}`}
      aria-label={`Method Cinematic Artifact for Step ${currentStep.num}: ${currentStep.title}`}
    >
      {/* 16:9 Full Viewport-Scale Cinematic Video Stage Container (Sharp Film/Document Artifact) */}
      <div className="relative w-full aspect-[16/9] overflow-hidden rounded-none border border-[#F3F1EB]/12 bg-gradient-to-b from-[#181716] via-[#161514] to-[#121110] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.75)]">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentStep.id}
            custom={direction}
            variants={variants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="absolute inset-0 w-full h-full flex flex-col justify-center items-center p-6 sm:p-8 md:p-10"
          >
            {/* Background Micro Film Texture & Exposure Vignette */}
            <div
              className="absolute inset-0 opacity-[0.03] pointer-events-none"
              style={{
                backgroundImage: `radial-gradient(#F3F1EB 1px, transparent 1px)`,
                backgroundSize: '18px 18px',
              }}
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#242320]/30 via-transparent to-transparent pointer-events-none" />

            {/* Subtle Photographic Inset Guide */}
            <div className="absolute inset-4 sm:inset-5 md:inset-6 border border-[#F3F1EB]/[0.05] pointer-events-none" />

            {/* Optical Corner Crop Marks */}
            <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 text-xs font-mono text-[#F3F1EB]/25 select-none pointer-events-none leading-none">
              ⌜
            </div>
            <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 text-xs font-mono text-[#F3F1EB]/25 select-none pointer-events-none leading-none">
              ⌝
            </div>
            <div className="absolute bottom-2.5 left-2.5 sm:bottom-3 sm:left-3 text-xs font-mono text-[#F3F1EB]/25 select-none pointer-events-none leading-none">
              ⌞
            </div>
            <div className="absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 text-xs font-mono text-[#F3F1EB]/25 select-none pointer-events-none leading-none">
              ⌟
            </div>

            {/* Media Content: Real Video or Refined Editorial Film Placeholder */}
            {currentStep.media.type === 'video' && currentStep.media.src ? (
              <video
                ref={videoRef}
                src={currentStep.media.src}
                poster={currentStep.media.poster}
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 w-full h-full object-cover z-0"
              />
            ) : (
              /* Refined Minimal Editorial Film Placeholder */
              <div className="relative z-10 w-full h-full flex flex-col items-center justify-center pointer-events-none text-center px-4">
                <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.32em] text-[#8C8D45] mb-2 sm:mb-2.5 font-medium">
                  {currentStep.media.accentWord || 'EDITORIAL PHASE'}
                </span>
                <div className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-4xl xl:text-5xl font-bold tracking-[0.16em] text-[#F3F1EB] uppercase select-none">
                  {currentStep.title}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default MethodMediaSystem;

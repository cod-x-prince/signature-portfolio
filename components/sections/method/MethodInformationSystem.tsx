"use client";

import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { METHOD_STEPS, type MethodStep } from '@/content/methodData';
import type { MethodInformationSystemProps } from './types';

// Light, airy typographic reveal: cubic-bezier(0.76, 0, 0.24, 1), 420ms
const INFO_TRANSITION = {
  duration: 0.42,
  ease: [0.76, 0, 0.24, 1] as const,
};

export const MethodInformationSystem: React.FC<MethodInformationSystemProps> = ({
  activeStep,
  direction,
  steps = METHOD_STEPS,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();
  const currentStep = steps[activeStep] || steps[0];

  const containerVariants = {
    initial: (dir: number) => ({
      opacity: 0,
      y: shouldReduceMotion ? 0 : dir > 0 ? 20 : -20,
    }),
    animate: {
      opacity: 1,
      y: 0,
      transition: shouldReduceMotion
        ? { duration: 0.15 }
        : {
            ...INFO_TRANSITION,
            staggerChildren: 0.05,
            delayChildren: 0.04,
          },
    },
    exit: (dir: number) => ({
      opacity: 0,
      y: shouldReduceMotion ? 0 : dir > 0 ? -16 : 16,
      transition: shouldReduceMotion
        ? { duration: 0.15 }
        : { duration: 0.22, ease: [0.76, 0, 0.24, 1] },
    }),
  };

  const itemVariants = {
    initial: (dir: number) => ({
      opacity: 0,
      y: shouldReduceMotion ? 0 : dir > 0 ? 12 : -12,
    }),
    animate: {
      opacity: 1,
      y: 0,
      transition: shouldReduceMotion ? { duration: 0.1 } : INFO_TRANSITION,
    },
  };

  return (
    <div
      className={`relative w-full max-w-none lg:max-w-2xl flex flex-col justify-center ${className}`}
      aria-label={`Method Information for Step ${currentStep.num}: ${currentStep.title}`}
    >
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={currentStep.id}
          custom={direction}
          variants={containerVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="space-y-6 sm:space-y-8 w-full"
        >
          {/* Large Editorial Headline & Premise (Refined Architectural Scale) */}
          <motion.div custom={direction} variants={itemVariants} className="space-y-3.5">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-[#F3F1EB] leading-[1.05]">
              {currentStep.title}
            </h2>
            <p className="font-serif italic font-normal text-lg sm:text-xl lg:text-2xl text-[#F3F1EB]/85 leading-snug pt-0.5">
              &ldquo;{currentStep.subtitle}&rdquo;
            </p>
          </motion.div>

          {/* Subordinate Narrative Body */}
          <motion.p
            custom={direction}
            variants={itemVariants}
            className="font-sans text-sm sm:text-base text-[#F3F1EB]/70 leading-relaxed max-w-md pt-1"
          >
            {currentStep.explanation}
          </motion.p>

          {/* Clean Editorial Deliverables / Outcomes */}
          {currentStep.deliverables && currentStep.deliverables.length > 0 && (
            <motion.div
              custom={direction}
              variants={itemVariants}
              className="pt-6 border-t border-[#F3F1EB]/10"
            >
              <div className="flex flex-col gap-3">
                {currentStep.deliverables.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 font-mono text-xs text-[#F3F1EB]/60 tracking-wider uppercase"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8C8D45] flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default MethodInformationSystem;

"use client";

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { METHOD_STEPS } from '@/content/methodData';
import type { MethodProgressSpineProps } from './types';

// Fast mechanical motion: cubic-bezier(0.22, 1, 0.36, 1), 220ms
const SPINE_TRANSITION = {
  duration: 0.24,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const MethodProgressSpine: React.FC<MethodProgressSpineProps> = ({
  activeStep,
  direction,
  steps = METHOD_STEPS,
  onSelectStep,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className={`relative flex flex-col items-center justify-center select-none ${className}`}
      aria-label="Method Precision Progress Spine"
      role="navigation"
    >
      {/* Precision Vertical Instrument Track — Scaled for Full Viewport Height */}
      <div className="relative flex flex-col items-center justify-between h-[360px] sm:h-[400px] lg:h-[440px] xl:h-[480px] w-24 lg:w-28">
        {/* Background Vertical Hairline with Edge Gradient Fade */}
        <div className="absolute top-4 bottom-4 left-5 -translate-x-1/2 w-[1px] bg-gradient-to-b from-transparent via-[#F3F1EB]/15 to-transparent" />

        {/* Step Nodes */}
        {steps.map((step, idx) => {
          const isActive = idx === activeStep;
          const isPassed = idx < activeStep;

          return (
            <div key={step.id} className="relative w-full flex items-center">
              <button
                type="button"
                onClick={() => onSelectStep?.(idx)}
                aria-label={`Jump to Step ${step.num}: ${step.title}`}
                aria-current={isActive ? 'step' : undefined}
                data-cursor="click"
                className="group relative z-10 flex items-center gap-3 py-2 pl-2.5 pr-2 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#8C8D45] rounded-full"
              >
                {/* Node Target */}
                <div className="relative flex items-center justify-center w-5 h-5">
                  {isActive ? (
                    /* Active Node: Precision Accent Instrument Core */
                    <>
                      <motion.div
                        layoutId="spineActiveOuterRing"
                        className="absolute inset-0.5 rounded-full border border-[#8C8D45] bg-[#1A1918]"
                        transition={shouldReduceMotion ? { duration: 0.1 } : SPINE_TRANSITION}
                      />
                      <div className="relative z-10 w-1.5 h-1.5 rounded-full bg-[#8C8D45]" />
                    </>
                  ) : (
                    /* Inactive Node: Restrained Minimal Dot */
                    <div
                      className={`w-1.5 h-1.5 rounded-full border transition-all duration-200 ${
                        isPassed
                          ? 'border-[#F3F1EB]/40 bg-[#F3F1EB]/20'
                          : 'border-[#F3F1EB]/20 bg-transparent group-hover:border-[#F3F1EB]/50 group-hover:bg-[#F3F1EB]/10'
                      }`}
                    />
                  )}
                </div>

                {/* Step Numeral */}
                <span
                  className={`font-mono text-xs tracking-widest transition-colors duration-200 ${
                    isActive
                      ? 'text-[#8C8D45] font-semibold'
                      : isPassed
                      ? 'text-[#F3F1EB]/60'
                      : 'text-[#F3F1EB]/25 group-hover:text-[#F3F1EB]/60'
                  }`}
                >
                  {step.num}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MethodProgressSpine;

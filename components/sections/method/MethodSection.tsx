"use client";

import React, { useRef } from 'react';
import { motion, useScroll, useReducedMotion } from 'framer-motion';
import { METHOD_STEPS } from '@/content/methodData';
import { MethodEnvironment } from '@/components/spatial/MethodEnvironment';
import { MethodMediaSystem } from './MethodMediaSystem';
import { MethodInformationSystem } from './MethodInformationSystem';
import { useMethodState } from './MethodStateController';
import type { MethodSectionProps } from './types';

export const MethodSection: React.FC<MethodSectionProps> = ({
  id = 'method',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { activeStep, direction, setStep } = useMethodState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  return (
    <div
      ref={containerRef}
      id={id}
      aria-label="The Method — Content Strategy & Production System"
      className={`relative w-full lg:w-[100vw] lg:min-w-[100vw] h-full min-h-screen flex flex-col justify-center world-charcoal bg-charcoal text-off-white px-6 sm:px-10 md:px-14 lg:px-14 xl:px-20 py-20 md:py-24 lg:py-0 overflow-visible flex-shrink-0 transition-colors duration-500 ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Attached Method Environment (Layer 1) */}
      <MethodEnvironment scrollYProgress={scrollYProgress} />

      {/* Main Full-Viewport Spatial Workspace (Zero Narrow Max-Width Wrapper) */}
      <div className="relative z-10 w-full flex items-center justify-between my-auto">
        {/* 12-Column Full-Viewport Grid — Unified Editorial Spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 xl:gap-12 items-center w-full max-w-[1440px] mx-auto">
          {/* Left System (Artifact / Visual Evidence): 6 Columns */}
          <div className="lg:col-span-6 xl:col-span-6 flex items-center justify-center lg:justify-start">
            <MethodMediaSystem
              activeStep={activeStep}
              direction={direction}
              steps={METHOD_STEPS}
            />
          </div>

          {/* Right System (Editorial Thinking / Interpretation): 6 Columns */}
          <div className="lg:col-span-6 xl:col-span-6 flex items-center justify-start lg:pl-2 xl:pl-6">
            <MethodInformationSystem
              activeStep={activeStep}
              direction={direction}
              steps={METHOD_STEPS}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MethodSection;

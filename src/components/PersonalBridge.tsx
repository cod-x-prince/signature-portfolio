import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { PortraitCycle } from './PortraitCycle';
import { CenterOutText } from './CenterOutText';

interface PersonalBridgeProps {
  isRevealed?: boolean;
}

export const PersonalBridge: React.FC<PersonalBridgeProps> = ({ isRevealed = false }) => {
  const shouldReduceMotion = useReducedMotion();

  // Easing curve for luxury editorial motion
  const easeCurve = [0.76, 0, 0.24, 1] as const;

  return (
    <section className="relative min-h-screen w-full bg-charcoal text-off-white flex flex-col justify-between p-6 sm:p-10 md:p-14 lg:p-16 overflow-hidden">

      {/* TOP ZONE — Quiet Identifier (delay: 0.15s, z-index: 10) */}
      <div className="relative z-10 w-full flex items-center justify-between text-off-white/60 pt-12 sm:pt-14">
        <motion.span
          initial={shouldReduceMotion ? { y: 0, opacity: 1 } : { y: 10, opacity: 0 }}
          animate={isRevealed ? { y: 0, opacity: 1 } : { y: 10, opacity: 0 }}
          transition={{ duration: 0.6, delay: shouldReduceMotion ? 0 : 0.15, ease: easeCurve }}
          className="font-sans text-xs tracking-[0.25em] font-semibold text-off-white/80 uppercase"
        >
          PARMBEER SINGH
        </motion.span>
      </div>

      {/* CENTER & LOWER ZONE — Asymmetric Editorial Spatial Grid (z-index: 10) */}
      <div className="relative z-10 w-full my-auto py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column (lg:col-span-5) — Living Portrait Frame & Editorial "SOME OF ME" Annotation */}
        <div className="lg:col-span-5 w-full max-w-sm sm:max-w-md lg:max-w-full mx-auto lg:mx-0">
          <motion.div
            initial={shouldReduceMotion ? { y: 0, scale: 1 } : { y: 50, scale: 0.985 }}
            animate={isRevealed ? { y: 0, scale: 1 } : { y: 50, scale: 0.985 }}
            transition={{ duration: 0.75, delay: shouldReduceMotion ? 0 : 0.1, ease: easeCurve }}
            className="relative w-full"
          >
            {/* Inner Wrapper Centered Directly on the 360px Portrait Image Frame */}
            <div className="relative w-[min(100%,360px)] mx-auto">
              {/* EDITORIAL "SOME OF ME" ANNOTATION RAIL — Positioned 20px immediately to the left of the main image frame */}
              <div className="absolute -left-6 sm:-left-7 top-[15%] bottom-[15%] flex flex-col items-center justify-start gap-3 pointer-events-none z-20">
                {/* Rotated Typography Reading Bottom -> Top (Single Phrase) */}
                <motion.span
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
                  animate={isRevealed ? { opacity: 1 } : { opacity: 0 }}
                  transition={{ duration: 0.6, delay: shouldReduceMotion ? 0 : 0.25, ease: easeCurve }}
                  className="font-sans text-[10px] tracking-[0.18em] text-off-white/45 font-medium uppercase [writing-mode:vertical-rl] rotate-180 select-none whitespace-nowrap"
                >
                  SOME OF ME ↓
                </motion.span>

                {/* Hand-Drawn Editorial SVG Line (Organic ink-like stroke) */}
                <svg
                  aria-hidden="true"
                  className="w-2.5 h-full max-h-[220px] overflow-visible text-off-white/30"
                  viewBox="0 0 10 220"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <motion.path
                    d="M 5,0 C 3.8,45 6.2,90 4.8,135 C 3.5,180 5.5,200 5,220"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    initial={shouldReduceMotion ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                    animate={isRevealed ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                    transition={{ duration: 0.8, delay: shouldReduceMotion ? 0 : 0.1, ease: easeCurve }}
                  />
                </svg>
              </div>

              {/* Living Portrait Marquee Stage */}
              <PortraitCycle isRevealed={isRevealed} />
            </div>
          </motion.div>
        </div>

        {/* Right Column (lg:col-span-7) — Asymmetric Positioning Statement Center-Out Mask Reveal (baseDelay: 0.18s) */}
        <div className="lg:col-span-7 flex flex-col justify-center lg:pl-6 text-left">
          <CenterOutText
            lines={[
              "I want to become the person clients think with,",
              "not just the person they work with."
            ]}
            baseDelay={0.18}
            staggerStep={0.025}
            duration={0.65}
            isRevealed={isRevealed}
            className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-light text-off-white leading-relaxed"
          />
        </div>
      </div>

      {/* BOTTOM ZONE — Natural Directional Cue (delay: 0.85s, SELECTED EDITORIAL ARCHIVE ↓, z-index: 10) */}
      <div className="relative z-10 w-full flex justify-end items-center pt-4">
        <motion.a
          href="#work"
          initial={shouldReduceMotion ? { y: 0, opacity: 1 } : { y: 15, opacity: 0 }}
          animate={isRevealed ? { y: 0, opacity: 1 } : { y: 15, opacity: 0 }}
          transition={{ duration: 0.6, delay: shouldReduceMotion ? 0 : 0.85, ease: easeCurve }}
          onClick={(e) => {
            e.preventDefault();
            const el = document.getElementById('work') || document.querySelector('section:nth-of-type(2)');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          className="group font-sans text-xs tracking-[0.2em] text-off-white/60 hover:text-off-white uppercase font-medium transition-colors flex items-center gap-2"
        >
          <span>WHAT YOU GET</span>
          <span className="inline-block transition-transform duration-200 group-hover:translate-y-0.5 text-off-white/50 group-hover:text-off-white">
            ↓
          </span>
        </motion.a>
      </div>
    </section>
  );
};

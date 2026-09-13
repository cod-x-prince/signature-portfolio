"use client";

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface WorkEditorialDividerProps {
  className?: string;
  style?: React.CSSProperties;
}

export const WorkEditorialDivider: React.FC<WorkEditorialDividerProps> = ({
  className = '',
  style,
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      role="separator"
      aria-label="Archive: Selected Work"
      style={style}
      className={`z-20 flex items-center justify-center select-none pointer-events-none ${className}`}
    >
      {/* Left Straight Hairline Rule (Muted Warm Grey ~0.22 Opacity) */}
      <motion.div
        initial={shouldReduceMotion ? { scaleX: 1, opacity: 0.22 } : { scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 0.22 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
        className="flex-1 h-px bg-[#F1EEE7] origin-right"
      />

      {/* Center Text Annotation (Sits Directly on Background, Subtle Breathing Glow) */}
      <motion.span
        initial={shouldReduceMotion ? { opacity: 0.75 } : { opacity: 0 }}
        whileInView={
          shouldReduceMotion
            ? { opacity: 0.75 }
            : {
                opacity: [0.68, 0.94, 0.68],
                textShadow: [
                  '0 0 0px rgba(241, 238, 231, 0)',
                  '0 0 10px rgba(241, 238, 231, 0.24)',
                  '0 0 0px rgba(241, 238, 231, 0)',
                ],
              }
        }
        viewport={{ once: true, amount: 0.2 }}
        transition={
          shouldReduceMotion
            ? { duration: 0.4 }
            : {
                opacity: {
                  repeat: Infinity,
                  duration: 6.5,
                  ease: 'easeInOut',
                  delay: 0.35,
                },
                textShadow: {
                  repeat: Infinity,
                  duration: 6.5,
                  ease: 'easeInOut',
                  delay: 0.35,
                },
              }
        }
        className="px-3.5 sm:px-5 font-mono text-[10px] sm:text-[11px] font-medium tracking-[0.24em] uppercase text-[#F1EEE7] whitespace-nowrap flex items-center gap-2"
      >
        <span className="text-[#F1EEE7]/50 text-[9px] tracking-[0.26em]">01 / ARCHIVE</span>
        <span className="text-[#F1EEE7]/30">·</span>
        <span>SELECTED WORK</span>
        <span className="text-[#F1EEE7]/30">·</span>
        <span className="font-sans text-[11px] opacity-75">↓</span>
      </motion.span>

      {/* Right Straight Hairline Rule (Muted Warm Grey ~0.22 Opacity) */}
      <motion.div
        initial={shouldReduceMotion ? { scaleX: 1, opacity: 0.22 } : { scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 0.22 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
        className="flex-1 h-px bg-[#F1EEE7] origin-left"
      />
    </div>
  );
};

export default WorkEditorialDivider;

"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EASE_SHUTTER } from '@/lib/intro-state';

interface WorkEditorialDividerProps {
  label?: string;
  ariaLabel?: string;
  surface?: 'light' | 'dark';
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Shared architectural hairline divider framing Selected Work and Verified Proof sections.
 */
export const WorkEditorialDivider: React.FC<WorkEditorialDividerProps> = ({
  label = 'Selected Work',
  ariaLabel = 'Archive: Selected Work',
  surface = 'light',
  className = '',
  style,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const isDark = surface === 'dark';
  const lineBg = isDark ? 'bg-[#F1EEE7]' : 'bg-[#151515]';
  const labelColor = isDark ? 'text-[#F1EEE7]' : 'text-[#151515]';

  return (
    <div
      role="separator"
      aria-label={ariaLabel}
      style={style}
      className={`z-20 flex items-center justify-center select-none pointer-events-none ${className}`}
    >
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 0.16 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: EASE_SHUTTER }}
        className={`flex-1 h-px ${lineBg} origin-right`}
      />

      <motion.span
        initial={{ opacity: 0 }}
        whileInView={
          shouldReduceMotion
            ? { opacity: 0.75 }
            : {
                opacity: [0.65, 0.92, 0.65],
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
              }
        }
        className={`px-3.5 sm:px-5 font-mono text-[10px] sm:text-[11px] font-medium tracking-[0.22em] uppercase ${labelColor} whitespace-nowrap flex items-center gap-1.5`}
      >
        <span>{label}</span>
        <span className="font-sans text-[11px] opacity-75">↓</span>
      </motion.span>

      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 0.16 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: EASE_SHUTTER }}
        className={`flex-1 h-px ${lineBg} origin-left`}
      />
    </div>
  );
};

export default WorkEditorialDivider;

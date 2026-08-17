import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

interface CenterOutTextProps {
  lines: string[];
  className?: string;
  staggerStep?: number; // Default: 0.05s
  baseDelay?: number;   // Default: 0.10s
  duration?: number;    // Default: 0.60s
  isRevealed?: boolean; // Optional explicit reveal trigger state
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
}

export const CenterOutText: React.FC<CenterOutTextProps> = ({
  lines,
  className = '',
  staggerStep = 0.05,
  baseDelay = 0.10,
  duration = 0.60,
  isRevealed,
  as: Component = 'div',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: '-50px' });
  const shouldReduceMotion = useReducedMotion();

  // If isRevealed prop is explicitly provided, use it; otherwise fallback to isInView
  const activeTrigger = isRevealed !== undefined ? isRevealed : isInView;

  return (
    <Component ref={containerRef as any} className={`space-y-2 ${className}`}>
      {lines.map((line, lineIdx) => {
        const chars = line.split('');
        const len = chars.length;
        const center = (len - 1) / 2;

        return (
          <div key={lineIdx} className="block overflow-hidden py-1">
            {chars.map((char, charIdx) => {
              const centerDistance = Math.abs(charIdx - center);
              const wave = Math.round(centerDistance);
              const charDelay = baseDelay + wave * staggerStep + lineIdx * 0.08;

              return (
                <span
                  key={charIdx}
                  className="inline-block overflow-hidden align-top"
                >
                  <motion.span
                    initial={shouldReduceMotion ? { y: 0 } : { y: '100%' }}
                    animate={activeTrigger ? { y: 0 } : { y: '100%' }}
                    transition={{
                      duration,
                      ease: [0.76, 0, 0.24, 1],
                      delay: shouldReduceMotion ? 0 : charDelay,
                    }}
                    className="inline-block"
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </motion.span>
                </span>
              );
            })}
          </div>
        );
      })}
    </Component>
  );
};

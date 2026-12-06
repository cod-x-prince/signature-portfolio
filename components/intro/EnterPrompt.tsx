'use client';

import React from 'react';
import { motion } from 'framer-motion';

export interface EnterPromptProps {
  reducedMotion: boolean;
  className?: string;
}

export const EnterPrompt: React.FC<EnterPromptProps> = ({ reducedMotion, className = '' }) => {
  return (
    <motion.span
      id="tap-to-enter-prompt"
      data-testid="tap-to-enter"
      initial={{ opacity: 0.45 }}
      animate={
        reducedMotion
          ? { opacity: 0.75 }
          : { opacity: [0.45, 0.75, 0.45] }
      }
      transition={
        reducedMotion
          ? { duration: 0.1 }
          : {
              opacity: {
                duration: 1.4,
                repeat: Infinity,
                ease: 'easeInOut',
              },
            }
      }
      className={`absolute bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 font-sans text-xs tracking-[0.18em] uppercase text-[#F7F6F2]/80 font-semibold pointer-events-none select-none text-center px-4 ${className}`}
      aria-hidden="true"
    >
      TAP ANYWHERE TO ENTER
    </motion.span>
  );
};

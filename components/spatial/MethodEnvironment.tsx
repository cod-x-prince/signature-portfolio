"use client";

import React from 'react';
import { motion, MotionValue, useTransform, useReducedMotion } from 'framer-motion';

interface MethodEnvironmentProps {
  scrollYProgress: MotionValue<number>;
}

export const MethodEnvironment: React.FC<MethodEnvironmentProps> = ({ scrollYProgress }) => {
  const shouldReduceMotion = useReducedMotion();

  // Spatial hierarchy: Thinking workspace (stronger presence than FOR, distinct from WHAT)
  // Environment translation: +65px -> 0px -> -60px
  const envY = useTransform(scrollYProgress, [0, 0.5, 1], [65, 0, -60]);
  const envOpacity = useTransform(scrollYProgress, [0, 0.25, 0.5, 0.75, 1], [0, 0.55, 0.70, 0.55, 0]);
  const envScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.975, 1.0, 1.025]);

  return (
    <motion.div
      aria-hidden="true"
      style={
        shouldReduceMotion
          ? { opacity: 0.6 }
          : {
              y: envY,
              opacity: envOpacity,
              scale: envScale,
            }
      }
      className="absolute inset-x-0 -top-24 -bottom-24 pointer-events-none select-none z-0 overflow-visible flex items-center justify-center"
    >
      {/* Editorial Thinking Workspace Volume:
          Broad tonal presence supporting the 4R thinking process in #1A1A1A gallery.
          Dissolves naturally into the world without rectangular borders, grids, or HUD styling. */}
      <div
        className="w-full max-w-7xl h-[92%] rounded-[3.5rem] bg-[#1a1a1a]"
        style={{
          background: 'radial-gradient(ellipse 75% 65% at 50% 50%, rgba(38, 38, 38, 0.70) 0%, rgba(28, 28, 28, 0.45) 60%, rgba(26, 26, 26, 0) 100%)',
          maskImage: 'radial-gradient(ellipse 88% 78% at 50% 50%, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 88%)',
          WebkitMaskImage: 'radial-gradient(ellipse 88% 78% at 50% 50%, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 88%)',
        }}
      />
    </motion.div>
  );
};

export default MethodEnvironment;

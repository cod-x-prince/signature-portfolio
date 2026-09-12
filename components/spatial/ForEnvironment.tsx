"use client";

import React from 'react';
import { motion, MotionValue, useTransform, useReducedMotion } from 'framer-motion';

interface ForEnvironmentProps {
  scrollYProgress: MotionValue<number>;
}

export const ForEnvironment: React.FC<ForEnvironmentProps> = ({ scrollYProgress }) => {
  const shouldReduceMotion = useReducedMotion();

  // Spatial lifecycle: Distant, transitional corridor (quieter and more diffuse than WHAT)
  // Environment translation: +55px -> 0px -> -45px (detached spatial delta)
  const envY = useTransform(scrollYProgress, [0, 0.5, 1], [55, 0, -45]);
  const envOpacity = useTransform(scrollYProgress, [0, 0.25, 0.5, 0.75, 1], [0, 0.35, 0.45, 0.35, 0]);
  const envScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.985, 1.0, 1.015]);

  return (
    <motion.div
      aria-hidden="true"
      style={
        shouldReduceMotion
          ? { opacity: 0.4 }
          : {
              y: envY,
              opacity: envOpacity,
              scale: envScale,
            }
      }
      className="absolute inset-x-0 -top-32 -bottom-32 pointer-events-none select-none z-0 overflow-visible flex items-center justify-center"
    >
      {/* Detached Soft White Environmental Corridor:
          Wide, diffuse atmospheric plane in #F3F1EB with warm #EAE6DE radial volume that dissolves seamlessly at the edges.
          Zero box borders or dark lines. */}
      <div
        className="w-full max-w-7xl h-[95%] rounded-[4rem]"
        style={{
          background: 'radial-gradient(ellipse 80% 65% at 50% 50%, rgba(234, 230, 222, 0.65) 0%, rgba(243, 241, 235, 0.40) 50%, rgba(243, 241, 235, 0) 100%)',
          maskImage: 'radial-gradient(ellipse 90% 80% at 50% 50%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 85%)',
          WebkitMaskImage: 'radial-gradient(ellipse 90% 80% at 50% 50%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 85%)',
        }}
      />
    </motion.div>
  );
};

export default ForEnvironment;

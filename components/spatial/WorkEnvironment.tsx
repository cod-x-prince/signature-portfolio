"use client";

import React from 'react';
import { motion, MotionValue, useTransform, useReducedMotion } from 'framer-motion';

interface WorkEnvironmentProps {
  scrollYProgress: MotionValue<number>;
}

export const WorkEnvironment: React.FC<WorkEnvironmentProps> = ({ scrollYProgress }) => {
  const shouldReduceMotion = useReducedMotion();

  // Spatial lifecycle: ENTER (0 -> 0.25) -> PEAK (0.25 -> 0.75) -> EXIT (0.75 -> 1)
  const envY = useTransform(scrollYProgress, [0, 0.5, 1], [60, 0, -50]);
  const envOpacity = useTransform(scrollYProgress, [0, 0.2, 0.5, 0.8, 1], [0, 0.65, 0.75, 0.65, 0]);
  const envScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.97, 1.0, 1.02]);

  return (
    <motion.div
      aria-hidden="true"
      style={
        shouldReduceMotion
          ? { opacity: 0.65 }
          : {
              y: envY,
              opacity: envOpacity,
              scale: envScale,
            }
      }
      className="absolute inset-x-0 -top-24 -bottom-24 pointer-events-none select-none z-0 overflow-visible flex items-center justify-center"
    >
      {/* Quiet Atmospheric Volume: 25-30% softer to ensure absolute focus on project typography */}
      <div
        className="w-full max-w-6xl h-[92%] rounded-[3.5rem]"
        style={{
          background: 'radial-gradient(ellipse 70% 60% at 50% 45%, rgba(28, 28, 28, 0.45) 0%, rgba(22, 22, 22, 0.25) 60%, rgba(21, 21, 21, 0) 100%)',
          maskImage: 'radial-gradient(ellipse 85% 75% at 50% 50%, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 85%)',
          WebkitMaskImage: 'radial-gradient(ellipse 85% 75% at 50% 50%, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 85%)',
        }}
      />
    </motion.div>
  );
};

export default WorkEnvironment;

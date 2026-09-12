"use client";

import React, { useEffect, useState } from 'react';
import { motion, MotionValue, useTransform, useReducedMotion, useMotionValue } from 'framer-motion';

interface Layer0Props {
  scrollYProgress?: MotionValue<number>;
}

export const Layer0: React.FC<Layer0Props> = ({ scrollYProgress }) => {
  const shouldReduceMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const fallbackProgress = useMotionValue(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile, { passive: true });
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Subtle delayed spatial inertia (approx 0.05x–0.08x scroll movement delta)
  // Tuned to create physical weight without visible distortion or disconnect
  const activeProgress = scrollYProgress || fallbackProgress;
  const layer0Y = useTransform(activeProgress, [0, 1], ['0%', '-4%']);

  return (
    <motion.div
      aria-hidden="true"
      style={
        shouldReduceMotion || isMobile
          ? {}
          : {
              y: layer0Y,
            }
      }
      className="fixed inset-0 w-full h-[106vh] -top-[3vh] pointer-events-none select-none z-0 bg-charcoal"
    />
  );
};

export default Layer0;

"use client";

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

interface HorizontalTrackProps {
  children: React.ReactNode;
}

export const HorizontalTrack: React.FC<HorizontalTrackProps> = ({ children }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const [isDesktop, setIsDesktop] = useState(false);
  const [travelDistance, setTravelDistance] = useState(0);
  const [trackHeight, setTrackHeight] = useState<number | undefined>(undefined);

  // Dynamic calculation: D_travel = W_runway - W_viewport, H_track = H_viewport + D_travel
  const recalculateDimensions = useCallback(() => {
    if (typeof window === 'undefined') return;

    const desktop = window.innerWidth >= 1024;
    setIsDesktop(desktop);

    if (!desktop || !runwayRef.current || !trackRef.current) {
      setTravelDistance(0);
      setTrackHeight(undefined);
      return;
    }

    const runwayWidth = runwayRef.current.scrollWidth;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const distance = Math.max(0, runwayWidth - viewportWidth);
    setTravelDistance(distance);
    setTrackHeight(viewportHeight + distance);
  }, []);

  useEffect(() => {
    recalculateDimensions();

    window.addEventListener('resize', recalculateDimensions);
    const observer = new ResizeObserver(recalculateDimensions);

    if (runwayRef.current) {
      observer.observe(runwayRef.current);
    }

    return () => {
      window.removeEventListener('resize', recalculateDimensions);
      observer.disconnect();
    };
  }, [recalculateDimensions]);

  // Framer Motion scroll pipeline over the measured outer vertical track
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  // 1:1 Vertical scroll progress to horizontal translation (0 to -D_travel)
  const x = useTransform(scrollYProgress, [0, 1], [0, -travelDistance]);

  const isHorizontalActive = isDesktop && !shouldReduceMotion;

  return (
    <section
      ref={trackRef}
      data-horizontal-track="true"
      aria-label="Editorial Horizontal Exhibition"
      className="relative w-full overflow-visible"
      style={{
        height: isHorizontalActive && trackHeight ? `${trackHeight}px` : 'auto',
      }}
    >
      {/* Sticky Viewport on Desktop / Normal Flow on Mobile */}
      <div
        className={
          isHorizontalActive
            ? 'relative sticky top-0 h-screen w-full overflow-hidden flex items-center'
            : 'w-full relative z-10'
        }
      >
        {/* Continuous Horizontal Runway on Desktop / Vertical Column on Mobile */}
        <motion.div
          ref={runwayRef}
          style={isHorizontalActive ? { x } : {}}
          className={
            isHorizontalActive
              ? 'relative flex flex-row flex-nowrap h-full items-stretch will-change-transform'
              : 'relative flex flex-col w-full'
          }
        >
          {children}
        </motion.div>
      </div>
    </section>
  );
};

export default HorizontalTrack;

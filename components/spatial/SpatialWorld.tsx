"use client";

import React, { useRef } from 'react';
import { useScroll } from 'framer-motion';
import { Layer0 } from './Layer0';

interface SpatialWorldProps {
  children: React.ReactNode;
}

export const SpatialWorld: React.FC<SpatialWorldProps> = ({ children }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Centralized scroll progress driving global spatial depth
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  return (
    <div
      ref={containerRef}
      className="spatial-world relative w-full min-h-screen"
      style={{
        perspective: '1400px',
        perspectiveOrigin: '50% 35%',
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Global Layer 0 World Plane */}
      <Layer0 scrollYProgress={scrollYProgress} />

      {/* Layer 2: Main Editorial Content Canvas */}
      <main className="relative z-10 w-full flex flex-col">
        {children}
      </main>
    </div>
  );
};

export default SpatialWorld;

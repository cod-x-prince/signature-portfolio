"use client";

import React, { useRef } from 'react';
import { useScroll } from 'framer-motion';
import { portfolioWork } from '@/content/work';
import { ReelAxisSystem } from './reel-axis/ReelAxisSystem';
import { WorkEnvironment } from '../spatial/WorkEnvironment';

export const WorkPreview: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  return (
    <div
      ref={containerRef}
      id="work"
      aria-label="Selected Work & Films"
      className="relative w-full lg:w-[100vw] lg:min-w-[100vw] h-full flex flex-col justify-center items-center world-charcoal bg-charcoal text-off-white px-6 py-12 md:px-12 lg:px-16 overflow-visible flex-shrink-0"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Subtle Atmospheric Volume Plane */}
      <WorkEnvironment scrollYProgress={scrollYProgress} />

      {/* Pure Foreground Core Work System (Left Film Stage + Reel Grid-Aligned Divider + Moving Project Archive) */}
      <div className="relative z-10 w-full my-auto">
        <ReelAxisSystem items={portfolioWork} />
      </div>
    </div>
  );
};

export default WorkPreview;

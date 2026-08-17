import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { portfolioWork, archiveHoldingState } from '../content/work';
import { FilmSelector } from './FilmSelector';

export const WorkPreview: React.FC = () => {
  const containerRef = useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const cardY = useTransform(scrollYProgress, [0, 1], [12, -12]);

  return (
    <section
      ref={containerRef}
      className="relative w-full bg-charcoal px-6 py-24 md:px-16 border-t border-line-dark overflow-hidden"
    >
      <div className="mx-auto max-w-5xl">
        {/* Section Header */}
        <div className="flex items-center justify-between border-b border-line-dark pb-6 mb-12 font-sans text-xs text-off-white/50 tracking-widest uppercase">
          <span>SELECTED PIECES</span>
          <span>05 FILMS</span>
        </div>

        <motion.div
          style={shouldReduceMotion ? {} : { y: cardY }}
          className="space-y-16"
        >
          {/* Selective Film Selector Hero Section */}
          <FilmSelector items={portfolioWork} defaultSelected={0} />

          {/* Authentic Editorial Holding Note */}
          <div className="rounded-lg border border-dashed border-line-dark bg-charcoal-soft/40 p-8 flex flex-col justify-between max-w-4xl mx-auto">
            <div className="font-mono text-xs text-off-white/40 tracking-widest uppercase">
              ARCHIVE STATUS // V1
            </div>

            <div className="my-6">
              <h3 className="font-display text-2xl font-bold tracking-tight text-off-white md:text-3xl">
                {archiveHoldingState.title}
              </h3>
              <div className="my-3 h-px w-16 bg-line-dark" />
              <p className="font-sans text-sm text-off-white/70 leading-relaxed">
                {archiveHoldingState.description}
              </p>
            </div>

            <div className="font-serif italic text-xs text-off-white/40">
              No fabricated portfolio volume or fake statistics.
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default WorkPreview;

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { siteConfig } from '../content/site';
import { CenterOutText } from './CenterOutText';

export const PositioningStatement: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const textX = useTransform(scrollYProgress, [0, 1], [-30, 30]);
  const textY = useTransform(scrollYProgress, [0, 1], [20, -20]);
  const opacity = useTransform(scrollYProgress, [0.1, 0.4, 0.8, 1], [0.5, 1, 1, 0.5]);

  const positioningLines = [
    "I want to become the person clients think with,",
    "not just the person they work with."
  ];

  return (
    <section
      ref={containerRef}
      className="relative w-full bg-charcoal px-6 py-28 md:px-16 border-t border-line-dark overflow-hidden"
    >
      <motion.div
        style={shouldReduceMotion ? {} : { x: textX, y: textY, opacity }}
        className="mx-auto max-w-5xl"
      >
        <span className="font-sans text-xs uppercase tracking-[0.25em] text-off-white/40 mb-6 block font-mono">
          POSITIONING & PROMISE
        </span>

        <CenterOutText
          lines={positioningLines}
          as="h2"
          staggerStep={0.05}
          baseDelay={0.10}
          duration={0.60}
          className="font-serif italic text-2xl md:text-4xl leading-relaxed text-off-white/90"
        />

        <div className="mt-12 h-px w-24 bg-line-dark" />

        <p className="mt-8 font-sans text-base md:text-xl text-off-white/70 max-w-3xl leading-relaxed">
          {siteConfig.promise}
        </p>
      </motion.div>
    </section>
  );
};

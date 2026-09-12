"use client";

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { siteConfig } from '@/content/site';

export const PortraitMoment: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const imageX = useTransform(scrollYProgress, [0, 1], [-20, 20]);
  const imageY = useTransform(scrollYProgress, [0, 1], [-20, 20]);

  const copyX = useTransform(scrollYProgress, [0, 1], [20, -20]);
  const copyY = useTransform(scrollYProgress, [0, 1], [20, -20]);

  return (
    <section
      ref={containerRef}
      className="relative w-full world-soft-white bg-off-white text-charcoal px-6 py-28 md:px-16 overflow-hidden transition-colors duration-500"
    >
      <div className="mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
        {/* Personal Portrait Image with Counter-Motion Parallax */}
        <motion.div
          style={shouldReduceMotion ? {} : { x: imageX, y: imageY }}
          className="md:col-span-5 relative overflow-hidden rounded-md border border-[#1A1A1A]/16 bg-[#EAE6DE] shadow-2xl"
        >
          <img
            src={siteConfig.portraitUrl}
            alt="Parmbeer Singh"
            width={480}
            height={560}
            loading="lazy"
            className="h-full w-full object-cover grayscale contrast-125 transition-transform duration-700 hover:scale-105"
          />
          <div className="absolute bottom-4 left-4 font-mono text-[10px] uppercase tracking-widest text-[#1A1A1A]/70 bg-[#F3F1EB]/90 px-2.5 py-1 backdrop-blur-sm rounded border border-[#1A1A1A]/10">
            PARMBEER SINGH · FOUNDER & STRATEGIST
          </div>
        </motion.div>

        {/* Narrative & Philosophy */}
        <motion.div
          style={shouldReduceMotion ? {} : { x: copyX, y: copyY }}
          className="md:col-span-7 space-y-6"
        >
          <span className="font-sans text-xs uppercase tracking-[0.25em] text-[#1A1A1A]/40 block font-mono">
            CREATOR WORLDVIEW
          </span>

          <h2 className="font-display text-3xl font-bold tracking-tight text-[#1A1A1A] md:text-5xl">
            I work at the intersection of communication, content, and visual storytelling.
          </h2>

          <p className="font-serif italic text-lg text-[#1A1A1A]/80 md:text-xl">
            My job is not to make ideas louder. It is to make them clearer, more credible, and more recognizably yours.
          </p>

          <p className="font-sans text-base text-[#1A1A1A]/70 leading-relaxed max-w-2xl">
            I believe the internet rewards people who communicate clearly, but many genuinely smart people struggle to represent themselves in a way that reflects who they actually are. That gap is what I work on.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default PortraitMoment;

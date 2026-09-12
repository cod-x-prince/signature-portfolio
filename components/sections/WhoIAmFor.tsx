"use client";

import React, { useState, useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ForEnvironment } from '../spatial/ForEnvironment';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { StickyNoteField } from './sticky-notes/StickyNoteField';
import { SlicedWaves } from './sliced-waves/SlicedWaves';
import { GlowCursor } from '@/components/ui/GlowCursor';

export const WhoIAmFor: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeNoteNum, setActiveNoteNum] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const headerY = useTransform(scrollYProgress, [0, 0.4, 0.8, 1], [24, 0, 0, -20]);
  const headerOpacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.6, 1, 1, 0.6]);

  return (
    <div
      ref={containerRef}
      id="for"
      aria-label="Who I Am For — Ideal Client Fit"
      className="relative w-full lg:w-[100vw] lg:min-w-[100vw] h-full min-h-screen flex flex-col justify-center world-soft-white bg-off-white text-charcoal px-6 py-20 md:py-28 lg:py-0 md:px-16 overflow-visible flex-shrink-0 transition-colors duration-500"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Detached Environmental Plane (Layer 1) */}
      <ForEnvironment scrollYProgress={scrollYProgress} />

      {/* Section-Local GlowCursor Interactive Atmospheric Container */}
      <GlowCursor
        color="#D8C7AE"
        secondaryColor="#8F806B"
        trailLength={32}
        trailWidth={6}
        trailTaper={0.88}
        followSpeed={0.14}
        glowIntensity={1.3}
        glowSpread={0.9}
        hotspot={0.38}
        brightness={1.05}
        opacity={0.65}
        pulseSpeed={0.35}
        noiseStrength={0.025}
        idleFade={true}
        idleTimeout={600}
        fadeDuration={750}
        blendMode="screen"
        className="w-full h-full flex flex-col justify-center pointer-events-auto"
      >
        {/* SlicedWaves Ambient Physical Field (Layer 1.5 — Subtle living surface in negative space) */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-[5] overflow-hidden" aria-hidden="true">
        <SlicedWaves
          color1="#6A6761"
          color2="#262522"
          color3="#908B83"
          columns={14}
          rows={8}
          barThickness={0.076}
          speed={0.085}
          travel={0.46}
          waveSpread={0.90}
          rowOffset={1.05}
          softness={0.06}
          glow={0.014}
          brightness={0.68}
          contrast={0.94}
          opacity={0.090}
          orientation="horizontal"
          mouseInteraction={true}
          mouseStrength={0.20}
          mouseRadius={0.24}
          grain={true}
          grainIntensity={0.010}
        />
      </div>

      {/* Main Section Content Layer (Layer 2 — Text remains clear and dominant) */}
      <div className="relative z-10 mx-auto max-w-5xl space-y-10 md:space-y-14">
        {/* Hero Editorial Headline with Dynamic Note Phrase Linkage */}
        <motion.div
          style={shouldReduceMotion ? {} : { y: headerY }}
          className="space-y-6 max-w-4xl"
        >
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[#1A1A1A] leading-[1.15]">
            <span className="relative inline-block">
              You already show up.
              <span
                className={`absolute bottom-0 left-0 w-full h-[1.5px] bg-[#8C8D45] transition-transform duration-300 origin-left pointer-events-none ${
                  activeNoteNum === '01' ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </span>{' '}
            <span>You have </span>
            <span className="relative inline-block">
              ideas worth hearing.
              <span
                className={`absolute bottom-0 left-0 w-full h-[1.5px] bg-[#8C8D45] transition-transform duration-300 origin-left pointer-events-none ${
                  activeNoteNum === '02' ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </span>{' '}
            <br className="hidden sm:inline" />
            <span className="font-serif italic font-normal text-[#1A1A1A]/80">
              You just need the{' '}
              <span className="relative inline-block not-italic font-serif italic">
                content to catch up.
                <span
                  className={`absolute bottom-0 left-0 w-full h-[1.5px] bg-[#8C8D45] transition-transform duration-300 origin-left pointer-events-none ${
                    activeNoteNum === '04' ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </span>
            </span>
          </h2>

          <p className="font-sans text-base sm:text-lg text-[#1A1A1A]/70 max-w-2xl leading-relaxed pt-1">
            I work primarily with personal-brand founders, CEOs, and domain experts who want clean, authoritative content{' '}
            <span className="relative inline-block text-[#1A1A1A]">
              without having to manage
              <span
                className={`absolute bottom-0 left-0 w-full h-[1.5px] bg-[#8C8D45] transition-transform duration-300 origin-left pointer-events-none ${
                  activeNoteNum === '03' ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </span>{' '}
            an entire production team.
          </p>
        </motion.div>

        {/* Bottom Zone: Secondary Agency Pathway */}
        <motion.div
          style={shouldReduceMotion ? {} : { opacity: headerOpacity }}
          className="pt-2 text-xs text-[#1A1A1A]/50"
        >
          {/* Quiet Secondary Agency Note */}
          <div className="font-sans italic text-[#1A1A1A]/45 max-w-md">
            * Also open to selective project-based collaborations with agencies when bandwidth allows.
          </div>
        </motion.div>
      </div>

      {/* Forward Directional Cue into The 4R Method — Anchored at bottom right of the screen */}
      <motion.div
        style={shouldReduceMotion ? {} : { opacity: headerOpacity }}
        className="absolute bottom-8 right-6 md:bottom-10 md:right-12 lg:bottom-12 lg:right-16 z-20"
      >
        <a
          href="#method"
          onClick={(e) => {
            e.preventDefault();
            const el = document.getElementById('method');
            if (el) {
              scrollTo(el, { duration: 1.2 });
            }
          }}
          className="group font-mono text-xs uppercase tracking-[0.2em] text-[#1A1A1A]/60 hover:text-[#1A1A1A] transition-colors flex items-center gap-2 cursor-pointer"
        >
          <span>HOW I TRANSLATE YOUR IDEAS</span>
          <span className="inline-block transition-transform duration-200 group-hover:translate-y-0.5 text-[#1A1A1A]/40 group-hover:text-[#1A1A1A]">
            ↓
          </span>
        </a>
      </motion.div>

      {/* Full-Section Sticky Note Desk Interaction Layer (Layer 3 — Spans entire Section 03) */}
      <StickyNoteField onActiveNoteChange={setActiveNoteNum} />
      </GlowCursor>
    </div>
  );
};

export default WhoIAmFor;

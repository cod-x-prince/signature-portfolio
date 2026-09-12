"use client";

import React, { useState, useRef } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent, useReducedMotion } from 'framer-motion';
import { fourRStages } from '@/content/fourR';
import { MethodEnvironment } from '../spatial/MethodEnvironment';

export const FourRInteractiveObject: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Foreground Artifact Spatial Depth Movement: +20px -> 0px -> -15px
  // Closer to camera and more responsive than MethodEnvironment (+65px -> -60px)
  const artifactY = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [20, 0, -15]
  );

  const containerOpacity = useTransform(
    scrollYProgress,
    [0, 0.08, 0.92, 1],
    [0.7, 1, 1, 0.6]
  );

  const containerScale = useTransform(
    scrollYProgress,
    [0, 0.08, 0.92, 1],
    [0.99, 1, 1, 0.99]
  );

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (shouldReduceMotion) return;
    if (latest < 0.25) {
      if (activeIdx !== 0) setActiveIdx(0);
    } else if (latest < 0.5) {
      if (activeIdx !== 1) setActiveIdx(1);
    } else if (latest < 0.75) {
      if (activeIdx !== 2) setActiveIdx(2);
    } else {
      if (activeIdx !== 3) setActiveIdx(3);
    }
  });

  const activeStage = fourRStages[activeIdx];

  return (
    <div
      ref={containerRef}
      id="method"
      aria-label="The 4R Method"
      className="relative w-full min-h-[140vh] lg:min-h-0 lg:w-[140vw] lg:min-w-[140vw] h-full flex flex-col justify-center world-charcoal bg-charcoal text-off-white px-6 py-20 md:py-28 lg:py-0 md:px-16 overflow-visible flex-shrink-0 transition-colors duration-500"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Attached Method Environment (Layer 1) */}
      <MethodEnvironment scrollYProgress={scrollYProgress} />

      {/* Main Interactive Stage & Foreground Artifact Layer (Layer 2) */}
      <motion.div
        style={shouldReduceMotion ? {} : { opacity: containerOpacity, scale: containerScale }}
        className="relative lg:static mx-auto max-w-5xl lg:max-w-6xl lg:pr-14 xl:pr-20 z-10 w-full"
      >
        {/* Spatial Section Indicator (No dividing border) */}
        <div className="flex items-center justify-between mb-14 font-sans text-xs text-off-white/50 tracking-widest uppercase">
          <span>04 HOW I THINK // THE 4R METHOD</span>
          <span>A SIMPLE SYSTEM FOR FOUNDERS</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 items-center">
          {/* Left Column: Direct Access Controls */}
          <div className="md:col-span-5 space-y-4">
            <h2 className="font-display text-3xl font-bold tracking-tight text-off-white md:text-4xl mb-6 leading-tight">
              A clear system for turning founder thinking into content that feels like you.
            </h2>

            <div className="space-y-3">
              {fourRStages.map((stage, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-label={`Select Stage 0${stage.step}: ${stage.title}`}
                    aria-pressed={isActive}
                    data-cursor="click"
                    className={`w-full text-left p-5 rounded-md border transition-all duration-300 ease-[0.16,1,0.3,1] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-off-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal ${
                      isActive
                        ? 'border-off-white bg-charcoal-soft text-off-white shadow-xl translate-x-1'
                        : 'border-line-dark bg-transparent text-off-white/40 hover:border-off-white/30 hover:text-off-white hover:translate-x-0.5'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-xs mb-1">
                      <span>STAGE {stage.step}</span>
                      <span>{stage.id.toUpperCase()}</span>
                    </div>
                    <div className="font-display text-lg font-semibold tracking-tight">
                      {stage.title}: <span className="font-sans font-normal text-sm">{stage.coreIdea}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Evolving Foreground 4R Artifact */}
          <div className="md:col-span-7">
            <motion.div
              style={
                shouldReduceMotion
                  ? { transformStyle: 'preserve-3d' }
                  : {
                      y: artifactY,
                      transformStyle: 'preserve-3d',
                    }
              }
              className="relative min-h-[440px] rounded-lg border border-line-dark/70 bg-charcoal-soft p-8 md:p-12 overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] flex flex-col justify-between transition-colors duration-500"
            >
              <motion.div
                key={activeStage.id}
                initial={shouldReduceMotion ? {} : { opacity: 0, y: 15, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between border-b border-line-dark/50 pb-4 font-mono text-xs text-off-white/40">
                  <span>ARTIFACT STATE // 0{activeIdx + 1} OF 04</span>
                  <span>{activeStage.title.toUpperCase()}</span>
                </div>

                <div>
                  <h3 className="font-display text-3xl font-bold text-off-white md:text-4xl">
                    {activeStage.title}
                  </h3>
                  <p className="mt-2 font-serif italic text-lg text-off-white/80">
                    "{activeStage.keyThought}"
                  </p>
                </div>

                <p className="font-sans text-base text-off-white/70 leading-relaxed">
                  {activeStage.summary}
                </p>

                <div className="rounded border border-line-dark/60 bg-charcoal/60 p-4">
                  <div className="font-mono text-xs text-off-white/40 uppercase tracking-widest mb-2">
                    Key Questions Explored:
                  </div>
                  <ul className="space-y-1 font-sans text-sm text-off-white/80 list-disc list-inside">
                    {activeStage.questions.map((q, qIdx) => (
                      <li key={qIdx}>{q}</li>
                    ))}
                  </ul>
                </div>
              </motion.div>

              <div className="border-t border-line-dark/50 pt-4 mt-6 font-sans text-xs text-off-white/50 flex justify-between items-center">
                <span>Success State:</span>
                <span className="font-semibold text-off-white/90">{activeStage.successState}</span>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default FourRInteractiveObject;

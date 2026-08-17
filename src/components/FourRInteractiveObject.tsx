import React, { useState, useRef } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent, useReducedMotion } from 'framer-motion';
import { fourRStages } from '../content/fourR';

export const FourRInteractiveObject: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const containerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Scroll progress through 200vh section drives stages and lateral composition
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Section 25: Scroll-driven lateral shifts across stages
  const objectX = useTransform(
    scrollYProgress,
    [0, 0.25, 0.5, 0.75, 1],
    [-30, 0, 30, 0, 0]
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
    <section
      ref={containerRef}
      className="relative min-h-[220vh] w-full bg-charcoal px-6 py-24 md:px-16 border-t border-line-dark"
    >
      {/* Sticky viewport frame to anchor the single evolving editorial object */}
      <div className="sticky top-24 mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="flex items-center justify-between border-b border-line-dark pb-6 mb-12 font-sans text-xs text-off-white/50 tracking-widest">
          <span>THE 4R METHOD</span>
          <span>ONE EVOLVING EDITORIAL ARTIFACT</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
          {/* Left Column: Direct Access Controls & Overview */}
          <div className="md:col-span-5 space-y-4">
            <h2 className="font-display text-3xl font-bold tracking-tight text-off-white md:text-4xl mb-6">
              A simple system for turning ideas into communication.
            </h2>

            <div className="space-y-3">
              {fourRStages.map((stage, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={stage.id}
                    onClick={() => setActiveIdx(idx)}
                    data-cursor="click"
                    className={`w-full text-left p-5 rounded-md border transition-all duration-300 ${
                      isActive
                        ? 'border-off-white bg-charcoal-soft text-off-white shadow-lg scale-[1.02]'
                        : 'border-line-dark bg-transparent text-off-white/40 hover:border-off-white/30 hover:text-off-white'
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

          {/* Right Column: The Single Evolving Artifact with Lateral Motion */}
          <div className="md:col-span-7">
            <motion.div
              style={shouldReduceMotion ? {} : { x: objectX }}
              className="relative min-h-[440px] rounded-lg border border-line-dark bg-charcoal-soft p-8 md:p-12 overflow-hidden shadow-2xl flex flex-col justify-between transition-colors duration-500"
            >
              {/* Evolving Artifact State View */}
              <motion.div
                key={activeStage.id}
                initial={shouldReduceMotion ? {} : { opacity: 0, y: 15, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between border-b border-line-dark pb-4 font-mono text-xs text-off-white/40">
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

                <div className="rounded border border-line-dark bg-charcoal/60 p-4">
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

              {/* Artifact Footer Success State */}
              <div className="border-t border-line-dark pt-4 mt-6 font-sans text-xs text-off-white/50 flex justify-between items-center">
                <span>Success State:</span>
                <span className="font-semibold text-off-white/90">{activeStage.successState}</span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { siteConfig } from '../content/site';

export const ContactResolution: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'start center'],
  });

  const backgroundColor = useTransform(
    scrollYProgress,
    [0, 1],
    ['#151515', '#F1EEE7']
  );

  const textColor = useTransform(
    scrollYProgress,
    [0, 1],
    ['#F1EEE7', '#151515']
  );

  return (
    <motion.section
      ref={containerRef}
      style={shouldReduceMotion ? { backgroundColor: '#F1EEE7', color: '#151515' } : { backgroundColor, color: textColor }}
      className="relative w-full px-6 py-28 md:px-16 transition-colors duration-300"
    >
      <div className="mx-auto max-w-5xl flex flex-col justify-between min-h-[50vh]">
        {/* Section Header */}
        <div className="flex items-center justify-between border-b border-line-light pb-6 font-sans text-xs opacity-60 tracking-widest">
          <span>CONTACT RESOLUTION</span>
          <span>START A CONVERSATION</span>
        </div>

        {/* Resolution Statement */}
        <div className="my-auto py-12">
          <h2 className="font-display text-4xl font-bold tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
            Have something worth saying?
          </h2>
          <p className="mt-4 font-serif italic text-2xl md:text-4xl opacity-80">
            Let's think about it.
          </p>
        </div>

        {/* Actions & Configurable Credentials */}
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between border-t border-line-light pt-8">
          <div className="flex flex-wrap items-center gap-6">
            <a
              href={siteConfig.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="click"
              className="inline-flex items-center justify-center rounded-full bg-charcoal px-8 py-4 font-sans text-sm font-semibold tracking-wider text-off-white transition-transform hover:scale-105 active:scale-95"
            >
              Book a discovery call
            </a>

            <a
              href={`mailto:${siteConfig.contactEmail}`}
              data-cursor="email"
              className="font-sans text-sm font-medium opacity-80 underline underline-offset-4 hover:opacity-100 transition-opacity"
            >
              Email directly ({siteConfig.contactEmail})
            </a>
          </div>

          <div className="font-sans text-xs opacity-50">
            © {new Date().getFullYear()} PARMBEER SINGH · All rights reserved.
          </div>
        </div>
      </div>
    </motion.section>
  );
};

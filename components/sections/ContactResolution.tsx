"use client";

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { siteConfig } from '@/content/site';

export const ContactResolution: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'start 35%'],
  });

  const backgroundColor = useTransform(
    scrollYProgress,
    [0, 1],
    ['#050505', '#FAFAFA']
  );

  const textColor = useTransform(
    scrollYProgress,
    [0, 1],
    ['#FAFAFA', '#050505']
  );

  const contentY = useTransform(scrollYProgress, [0, 1], [30, 0]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [0.6, 1]);

  return (
    <motion.div
      ref={containerRef}
      id="contact"
      aria-label="Contact — Environmental Resolution"
      style={
        shouldReduceMotion
          ? { backgroundColor: '#FAFAFA', color: '#050505' }
          : { backgroundColor, color: textColor, transformStyle: 'preserve-3d' }
      }
      className="relative w-full px-6 py-24 md:py-32 md:px-16 transition-colors duration-300"
    >
      <motion.div
        style={shouldReduceMotion ? {} : { y: contentY, opacity: contentOpacity }}
        className="mx-auto max-w-5xl flex flex-col justify-between min-h-[45vh]"
      >
        {/* Spatial Section Indicator (No dividing border) */}
        <div className="flex items-center justify-between mb-12 font-sans text-xs opacity-60 tracking-widest uppercase">
          <span>06 CONTACT RESOLUTION</span>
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

        {/* Actions & Credentials (No dividing border) */}
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between pt-12 mt-12">
          <div className="flex flex-wrap items-center gap-6">
            <a
              href={siteConfig.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="click"
              className="inline-flex items-center justify-center rounded-full bg-charcoal px-8 py-4 font-sans text-sm font-semibold tracking-wider text-off-white shadow-lg hover:shadow-2xl transition-all duration-300 ease-[0.16,1,0.3,1] hover:-translate-y-0.5 active:translate-y-0 outline-none focus-visible:ring-2 focus-visible:ring-charcoal focus-visible:ring-offset-2"
            >
              Book a discovery call
            </a>

            <a
              href={`mailto:${siteConfig.contactEmail}`}
              data-cursor="email"
              className="group relative inline-flex items-center gap-1.5 font-sans text-sm font-medium opacity-85 hover:opacity-100 transition-opacity focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current py-1 cursor-pointer"
            >
              <span className="relative">
                Email directly ({siteConfig.contactEmail})
                <span className="absolute bottom-0 left-0 w-full h-[1px] bg-current scale-x-0 group-hover:scale-x-100 transition-transform duration-250 origin-left" />
              </span>
              <span className="text-xs inline-block transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 opacity-70 group-hover:opacity-100">
                ↗
              </span>
            </a>
          </div>

          <div className="font-sans text-xs opacity-50">
            © {new Date().getFullYear()} PARMBEER SINGH · All rights reserved.
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ContactResolution;

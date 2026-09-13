"use client";

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { CenterOutText } from '../typography/CenterOutText';
import { ThinkingDots } from './ThinkingDots';
import { InstantCamera } from './instant-camera/InstantCamera';
import { WhoHelloIdentitySheet } from './WhoHelloIdentitySheet';
import { useConnectState } from '../navigation/useConnectState';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';

interface PersonalBridgeProps {
  isRevealed?: boolean;
  initialIdentityOpen?: boolean;
  isHandoffComplete?: boolean;
}

export const PersonalBridge: React.FC<PersonalBridgeProps> = ({
  isRevealed = true,
  initialIdentityOpen = true,
  isHandoffComplete = true,
}) => {
  const containerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { isOpen: isConnectOpen } = useConnectState();
  const { scrollTo } = useSmoothScroll();

  // Easing curve for luxury editorial motion
  const easeCurve = [0.76, 0, 0.24, 1] as const;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  // Spatial scroll-driven depth layers
  const cameraY = useTransform(scrollYProgress, [0, 1], [0, -45]);
  const cameraOpacity = useTransform(scrollYProgress, [0, 0.7, 1], [1, 0.95, 0.35]);
  const cameraScale = useTransform(scrollYProgress, [0, 1], [1, 0.98]);

  const headlineY = useTransform(scrollYProgress, [0, 1], [0, -85]);
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.6, 1], [1, 0.9, 0.25]);

  const cueOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const cueY = useTransform(scrollYProgress, [0, 0.3], [0, -15]);

  return (
    <section
      ref={containerRef}
      id="who"
      aria-label="Who I Am — Personal Bridge & Living Portrait"
      className="relative min-h-screen w-full world-soft-white bg-off-white text-charcoal flex flex-col justify-between p-6 sm:p-10 md:p-14 lg:p-16"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Background Thinking Dots Density Field (Layer 0 behind content) */}
      <ThinkingDots />

      {/* WHO — HELLO → RED IDENTITY SHEET (01 — WHO Editorial Interaction Layer) */}
      <WhoHelloIdentitySheet
        initialOpen={initialIdentityOpen}
        isHandoffComplete={isHandoffComplete}
      />

      {/* TOP ZONE — Spacing Spacer for Fixed Brand Signature */}
      <div className="relative z-10 w-full pt-8 sm:pt-10" />

      {/* CENTER ZONE — Asymmetric Editorial Grid (Instant Camera + Statement + Hero Orb) */}
      {/*
        Spatial Composition Sentence:
        CAMERA (upper left) → EMERGING PRINT (mid-low left) → STATEMENT TEXT (right) → HERO DOT ORB
        On desktop, the camera is lifted upward so the fully extended print's bottom border
        lands right in the horizontal baseline zone of the 3-line statement copy.
      */}
      <div className="relative z-20 w-full my-auto py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
        {/* Left Column (lg:col-span-5) — Photorealistic 2.5D Instant Camera Experience */}
        <motion.div
          style={
            shouldReduceMotion
              ? {}
              : {
                  y: cameraY,
                  opacity: cameraOpacity,
                  scale: cameraScale,
                }
          }
          className="lg:col-span-5 w-full max-w-sm sm:max-w-md lg:max-w-full mx-auto lg:mx-0 flex justify-center items-center -mt-6 sm:-mt-10 lg:-mt-14 xl:-mt-16"
        >
          <motion.div
            initial={shouldReduceMotion ? { y: 0, scale: 1 } : { y: 40, scale: 0.985 }}
            animate={isRevealed ? { y: 0, scale: 1 } : { y: 40, scale: 0.985 }}
            transition={{ duration: 0.75, delay: shouldReduceMotion ? 0 : 0.1, ease: easeCurve }}
            className="relative w-full max-w-[480px] py-2"
          >
            <InstantCamera
              autoPrint={isRevealed}
            />
          </motion.div>
        </motion.div>

        {/* Right Column (lg:col-span-7) — Positioning Statement */}
        <motion.div
          style={
            shouldReduceMotion
              ? {}
              : {
                  y: headlineY,
                  opacity: headlineOpacity,
                }
          }
          className="lg:col-span-7 flex flex-col justify-center text-left pt-2 sm:pt-4 lg:pt-12 xl:pt-14"
        >
          <CenterOutText
            lines={[
              "I don't just edit.",
              "I help founders communicate ideas",
              "that deserve to be understood."
            ]}
            baseDelay={0.18}
            staggerStep={0.025}
            duration={0.65}
            isRevealed={isRevealed}
            className="text-base sm:text-lg md:text-xl lg:text-[22px] xl:text-[26px] font-light text-[#1A1A1A] leading-[1.4]"
          />
        </motion.div>
      </div>

      {/* BOTTOM ZONE — Natural Directional Cue with Synchronized Connect Focus */}
      <motion.div
        style={
          shouldReduceMotion
            ? { opacity: isConnectOpen ? 0.18 : 1 }
            : {
                opacity: isConnectOpen ? 0.18 : cueOpacity,
                y: cueY,
              }
        }
        className="relative z-10 w-full flex justify-end items-center pt-4 transition-opacity duration-300"
      >
        <motion.a
          href="#work"
          initial={shouldReduceMotion ? { y: 0, opacity: 1 } : { y: 15, opacity: 0 }}
          animate={isRevealed ? { y: 0, opacity: 1 } : { y: 15, opacity: 0 }}
          transition={{ duration: 0.6, delay: shouldReduceMotion ? 0 : 0.85, ease: easeCurve }}
          onClick={(e) => {
            e.preventDefault();
            const el = document.getElementById('work') || document.querySelector('section:nth-of-type(2)');
            if (el) {
              scrollTo(el as HTMLElement, { duration: 1.2 });
            }
          }}
          className="group font-sans text-xs tracking-[0.2em] text-[#1A1A1A]/80 hover:text-[#1A1A1A] uppercase font-semibold transition-colors flex items-center gap-2 cursor-pointer"
        >
          <span>WHAT YOU GET</span>
          <span className="inline-block transition-transform duration-200 group-hover:translate-y-0.5 text-[#1A1A1A]/60 group-hover:text-[#1A1A1A]">
            ↓
          </span>
        </motion.a>
      </motion.div>
    </section>
  );
};

export default PersonalBridge;

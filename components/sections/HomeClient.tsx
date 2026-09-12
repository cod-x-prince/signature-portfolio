"use client";

import React, { useState } from 'react';
import { useMotionValue, useTransform, motion, useReducedMotion } from 'framer-motion';
import { SignatureLoader } from '@/components/experience/SignatureLoader';
import { PersonalBridge } from '@/components/sections/PersonalBridge';
import { HeroWorkTransition } from '@/components/sections/HeroWorkTransition';
import { WorkPreview } from '@/components/sections/WorkPreview';
import { WhoIAmFor } from '@/components/sections/WhoIAmFor';
import { MethodSection } from '@/components/sections/method/MethodSection';
import { PositioningStatement } from '@/components/sections/PositioningStatement';
import { ContactResolution } from '@/components/sections/ContactResolution';
import { PageTransition } from '@/components/layout/PageTransition';
import { SpatialWorld } from '@/components/spatial/SpatialWorld';
import { HorizontalTrack } from '@/components/layout/HorizontalTrack';
import { setScrollOwner } from '@/components/navigation/scrollOwnership';

export const HomeClient: React.FC = () => {
  const [isLoaderFinished, setIsLoaderFinished] = useState(false);
  const [isSiteEntered, setIsSiteEntered] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const handoffProgress = useMotionValue(0);
  const heroY = useTransform(
    handoffProgress,
    [0, 1],
    shouldReduceMotion ? ['0vh', '0vh'] : ['100vh', '0vh']
  );

  const isPersonalBridgeRevealed = isLoaderFinished ? true : isSiteEntered;

  const handleLoaderComplete = () => {
    setIsLoaderFinished(true);
    setScrollOwner('SECTION_NAV');
  };

  return (
    <>
      {/* Signature Loader Overlay & Frame-Preserved Showreel */}
      {!isLoaderFinished && (
        <SignatureLoader
          handoffProgress={handoffProgress}
          onHandoffComplete={() => setIsSiteEntered(true)}
          onComplete={handleLoaderComplete}
        />
      )}

      {/* Main Page Content with Scroll-Linked Entry Overlay */}
      <motion.div
        style={{
          y: isLoaderFinished ? 0 : heroY,
        }}
        className={`w-full relative ${
          !isLoaderFinished
            ? 'z-[60] shadow-[0_-20px_50px_rgba(0,0,0,0.35)] pointer-events-none'
            : ''
        }`}
      >
        <PageTransition>
          <SpatialWorld>
            {/* Stage 1: Vertical Hero & Introduction (CAPTURE) */}
            <section id="intro" aria-label="Introduction" className="w-full relative">
              <PersonalBridge isRevealed={isPersonalBridgeRevealed} />
            </section>

            {/* Hero -> Work Exposure / Film Transport Cinematic Transition */}
            <HeroWorkTransition />

            {/* Stage 2: Single Continuous Horizontal Runway (WHAT -> FOR -> METHOD -> POSITION) */}
            <HorizontalTrack>
              <WorkPreview />
              <WhoIAmFor />
              <MethodSection />
              <PositioningStatement />
            </HorizontalTrack>

            {/* Stage 3: Vertical Contact & Resolution */}
            <section id="contact" aria-label="Contact & Discovery" className="w-full relative">
              <ContactResolution />
            </section>
          </SpatialWorld>
        </PageTransition>
      </motion.div>
    </>
  );
};

export default HomeClient;

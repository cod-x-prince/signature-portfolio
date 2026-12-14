"use client";

import React from 'react';
import { YouMeHero } from '@/components/hero/YouMeHero';
import { WorkSection } from '@/components/work/WorkSection';
import { VerifiedProofSection } from '@/components/proof/VerifiedProofSection';
import { EditorialLineNavigation } from '@/components/navigation/EditorialLineNavigation';
import { SectionTransition } from '@/components/transitions/SectionTransition';
import { WhoHelloIdentitySheet } from '@/components/hello/WhoHelloIdentitySheet';
import { TypographyFooter } from '@/components/footer/TypographyFooter';

interface PortfolioHomeProps {
  isHandoffComplete?: boolean;
}

/**
 * Top-level portfolio composition assembling Hero (with bounded HELLO shutter),
 * Selected Work accordion, Verified Proof 3D stage, right-rail nav, and Footer.
 */
export const PortfolioHome: React.FC<PortfolioHomeProps> = ({
  isHandoffComplete = true,
}) => {
  return (
    <div className="relative w-full min-h-screen bg-[#000000] text-[#F1EEE7] selection:bg-[#F1EEE7] selection:text-[#151515]">
      {/* ── GLOBAL NAVIGATION SYSTEMS ── */}
      {/* Desktop Authoritative Right-Rail Navigation (lg:flex) */}
      <EditorialLineNavigation isHandoffComplete={isHandoffComplete} />

      {/* ── SECTION 1: THE YOU × ME HERO EXPERIENCE ── */}
      <section
        id="hero-you-me"
        aria-label="The YOU × ME Creative Partnership Hero"
        className="relative w-full bg-[#000000] overflow-clip"
      >
        <div id="intro" className="absolute top-0 left-0 pointer-events-none" />

        {/* Sticky top-anchored HELLO notch & drawer bounded strictly inside Hero (above nav z-40) */}
        <div className="pointer-events-none absolute inset-0 z-50">
          <WhoHelloIdentitySheet
            isHandoffComplete={isHandoffComplete}
            autoOpenOnHandoff={true}
          />
        </div>

        <SectionTransition variant="hero" surfaceClassName="bg-[#000000]">
          <div className="relative w-full min-h-[100dvh] lg:h-[100svh] lg:min-h-[620px] flex flex-col justify-between bg-[#000000]">
            <YouMeHero isHandoffComplete={isHandoffComplete} />

            {/* Smooth Editorial Action Anchor */}
            <div className="relative z-20 w-full flex justify-center pb-5 sm:pb-6 -mt-8 pointer-events-auto shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('open-hello-sheet'));
                  }
                }}
                className="group inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-white/10 hover:border-white/30 bg-black/40 backdrop-blur-md font-mono text-[11px] tracking-[0.2em] uppercase text-white/50 hover:text-white transition-all cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
                aria-label="Discover Who I Am — View Identity Information"
              >
                <span>DISCOVER WHO I AM</span>
                <span className="inline-block transition-transform duration-200 group-hover:-translate-y-0.5 text-white/40 group-hover:text-white">
                  ↑
                </span>
              </button>
            </div>
          </div>
        </SectionTransition>
      </section>

      {/* ── SECTION 2: SELECTED EDITORIAL WORK (GENERATION 3) ── */}
      <SectionTransition variant="curtain" surfaceClassName="bg-[#F1EEE7] relative z-20">
        <WorkSection />
      </SectionTransition>

      {/* ── SECTION 3: VERIFIED PROOF & HOW I WORK (FLOWING MENU STAGE) ── */}
      <div className="bg-[#111111] relative z-30">
        <VerifiedProofSection />
      </div>

      {/* ── MONUMENTAL SCROLL-CONTROLLED TYPOGRAPHY FOOTER ── */}
      <TypographyFooter />
    </div>
  );
};

export default PortfolioHome;
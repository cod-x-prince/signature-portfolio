"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { EASE_SHUTTER } from '@/lib/intro-state';
import type { ClientProofProfile } from '@/content/results';

interface ProofCardBodyProps {
  profile: ClientProofProfile;
  isActive: boolean;
}

/** Displays a single verified client growth metric readout and external reel link. */
const ProofCardBody: React.FC<ProofCardBodyProps> = ({ profile, isActive }) => (
  <>
    <div className="flex flex-wrap items-center gap-2.5 mb-3">
      <span className="px-2.5 py-1 rounded-full bg-[#FF8B4D]/[0.14] border border-[#FF8B4D]/35 font-mono text-[10px] tracking-[0.16em] uppercase text-[#FF8B4D]">
        {profile.category}
      </span>
      <span className="font-mono text-[11px] tracking-[0.12em] text-[#F1EEE7]/55">
        {profile.handle}
      </span>
    </div>

    <h3 className="font-display font-semibold text-[clamp(1.35rem,2.2vw,2.1rem)] tracking-tight text-[#F1EEE7] mb-3 break-words">
      {profile.clientName}
    </h3>

    {/* Giant tabular verified metric */}
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-4">
      <span
        data-testid={isActive ? 'proof-active-stat-value' : undefined}
        className="font-display font-bold text-[clamp(3rem,6.4vw,6.2rem)] leading-[0.9] tracking-[-0.03em] text-[#F1EEE7]"
      >
        {profile.statValue}
      </span>
      <div className="flex flex-col">
        <span className="font-display font-semibold text-base sm:text-xl tracking-[0.06em] uppercase text-[#FF8B4D]">
          {profile.statUnit}
        </span>
        <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#F1EEE7]/45">
          {profile.statCaption}
        </span>
      </div>
    </div>

    {profile.profitMetric && (
      <div className="mb-4 p-3.5 rounded-xl bg-[#181818] border border-white/[0.12] flex items-baseline justify-between gap-4 max-w-md">
        <div>
          <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#F1EEE7]/50">
            {profile.profitMetric.label}
          </div>
          {profile.profitMetric.note && (
            <div className="font-sans text-xs text-[#F1EEE7]/55 mt-0.5">
              {profile.profitMetric.note}
            </div>
          )}
        </div>
        <div className="font-display font-bold text-xl sm:text-2xl text-[#FF8B4D]">
          {profile.profitMetric.value}
        </div>
      </div>
    )}

    <p className="font-sans text-sm sm:text-base text-[#F1EEE7]/70 leading-relaxed max-w-[54ch] mb-5">
      {profile.summary}
    </p>

    <div className="flex flex-wrap items-center gap-2 mb-6">
      {profile.tools.map((tool) => (
        <span
          key={tool}
          className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/10 font-mono text-[10px] tracking-[0.14em] uppercase text-[#F1EEE7]/75"
        >
          {tool}
        </span>
      ))}
    </div>

    <div className="flex flex-wrap items-center gap-4">
      <a
        data-testid={isActive ? 'proof-active-reel-link' : undefined}
        href={profile.reelUrl}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={isActive ? 0 : -1}
        className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#F1EEE7] text-[#111111] font-sans font-semibold text-xs sm:text-sm tracking-tight hover:bg-[#FF8B4D] hover:text-[#111111] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8B4D]"
      >
        <span>View Verified Reel</span>
        <span aria-hidden="true">↗</span>
      </a>

      {profile.link !== profile.reelUrl && (
        <a
          href={profile.link}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={isActive ? 0 : -1}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F1EEE7]/65 hover:text-[#F1EEE7] transition-colors"
        >
          <span>Profile ({profile.handle})</span>
          <span aria-hidden="true">↗</span>
        </a>
      )}
    </div>
  </>
);

export interface ProofClientCardProps {
  profile: ClientProofProfile;
  index: number;
  activeIndex: number;
  isDesktop: boolean;
  reduceMotion: boolean;
  stepDurationSec?: number;
}

/** Scroll-synchronized desktop card / stacked mobile card for each client proof case. */
export const ProofClientCard: React.FC<ProofClientCardProps> = ({
  profile,
  index,
  activeIndex,
  isDesktop,
  reduceMotion,
  stepDurationSec = 1.25,
}) => {
  const isActive = index === activeIndex;
  const offset = index - activeIndex;

  if (!isDesktop) {
    return (
      <div className="min-w-0 py-6 border-b border-white/10 last:border-b-0">
        <ProofCardBody profile={profile} isActive={true} />
      </div>
    );
  }

  const targetY = offset < 0 ? '-34%' : offset > 0 ? '34%' : '0%';
  const targetOpacity = isActive ? 1 : 0;
  const targetScale = isActive ? 1 : 0.97;

  return (
    <div
      className="absolute inset-x-0 top-1/2 -translate-y-1/2 min-w-0"
      style={{ pointerEvents: isActive ? 'auto' : 'none' }}
    >
      <motion.div
        aria-hidden={!isActive}
        initial={false}
        animate={{
          y: targetY,
          opacity: targetOpacity,
          scale: targetScale,
        }}
        transition={{
          duration: reduceMotion ? 0 : stepDurationSec,
          ease: EASE_SHUTTER,
        }}
        className="min-w-0 will-change-transform"
      >
        <ProofCardBody profile={profile} isActive={isActive} />
      </motion.div>
    </div>
  );
};

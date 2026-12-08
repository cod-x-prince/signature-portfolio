"use client";

import React, { useEffect, useRef, useState } from 'react';
import { animate, useInView, useMotionValue } from 'framer-motion';
import { clientProofProfiles, type ClientProofProfile } from '@/content/results';

function parseStatViews(statValue: string): number {
  const cleaned = statValue.replace(/[,+]/g, '').trim().toUpperCase();
  if (cleaned.endsWith('K')) {
    return (parseFloat(cleaned.slice(0, -1)) || 0) * 1000;
  }
  if (cleaned.endsWith('M')) {
    return (parseFloat(cleaned.slice(0, -1)) || 0) * 1000000;
  }
  return parseFloat(cleaned) || 0;
}

function formatAnimatedStat(value: number, targetRaw: string, isSettled: boolean): string {
  if (isSettled) return targetRaw;
  const clamped = Math.max(0, value);
  if (clamped >= 10000) {
    return `${Math.round(clamped / 1000)}K+`;
  }
  if (targetRaw.toUpperCase().includes('K')) {
    return `${(clamped / 1000).toFixed(1)}K+`;
  }
  return Math.round(clamped).toLocaleString('en-US');
}

function getStatCharWidthClass(ch: string): string {
  if (/\d/.test(ch)) return 'w-[0.68em]';
  if (ch === '.' || ch === ',') return 'w-[0.28em]';
  if (ch === 'K' || ch === 'k') return 'w-[0.76em]';
  if (ch === '+') return 'w-[0.58em]';
  return 'w-auto';
}

function getCommonPrefixLength(a: string, b: string): number {
  const max = Math.min(a.length, b.length);
  let i = 0;
  while (i < max && a[i] === b[i]) {
    i += 1;
  }
  return i;
}

/**
 * Interrupt-safe smart typewriter replacement hook:
 * deletes differing suffix down to common prefix, then types the new target string.
 */
function useSmartTypewriter(
  targetText: string,
  reduceMotion: boolean,
  durationMs: number,
  enabled: boolean
): { text: string; isTyping: boolean } {
  const [text, setText] = useState<string>(targetText);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const currentTextRef = useRef<string>(targetText);

  useEffect(() => {
    if (!enabled || reduceMotion) {
      currentTextRef.current = targetText;
      setText(targetText);
      setIsTyping(false);
      return;
    }

    const fromText = currentTextRef.current;
    if (fromText === targetText) {
      setIsTyping(false);
      return;
    }

    const prefixLen = getCommonPrefixLength(fromText, targetText);
    const deleteCount = fromText.length - prefixLen;
    const typeCount = targetText.length - prefixLen;

    const deleteDuration = deleteCount > 0 ? Math.min(260, Math.max(130, durationMs * 0.27)) : 0;
    const typeDuration = Math.max(220, durationMs - deleteDuration);

    let rafId = 0;
    const startTime = performance.now();
    setIsTyping(true);

    const tick = (now: number) => {
      const elapsed = now - startTime;

      if (elapsed < deleteDuration && deleteCount > 0) {
        const p = Math.min(1, elapsed / deleteDuration);
        const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const nextLen = fromText.length - Math.round(deleteCount * eased);
        const next = fromText.slice(0, nextLen);
        currentTextRef.current = next;
        setText(next);
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const typeElapsed = elapsed - deleteDuration;
      const p = typeDuration > 0 ? Math.min(1, typeElapsed / typeDuration) : 1;
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const nextLen = prefixLen + Math.round(typeCount * eased);
      const next = targetText.slice(0, nextLen);
      currentTextRef.current = next;
      setText(next);

      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentTextRef.current = targetText;
        setText(targetText);
        setIsTyping(false);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [targetText, reduceMotion, durationMs, enabled]);

  return { text, isTyping };
}

interface AnimatedStatValueProps {
  statValue: string;
  activeIndex: number;
  isActive: boolean;
  isDesktop: boolean;
  reduceMotion: boolean;
  stepDurationSec: number;
}

/**
 * Counts up or down smoothly between proof stats with fixed-width character cells
 * so digits never jitter horizontally during counting.
 */
const AnimatedStatValue: React.FC<AnimatedStatValueProps> = ({
  statValue,
  activeIndex,
  isActive,
  isDesktop,
  reduceMotion,
  stepDurationSec,
}) => {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(spanRef, { once: false, amount: 0.2 });
  const prevActiveIndexRef = useRef<number>(activeIndex);
  const hasAnimatedInitialRef = useRef<boolean>(false);

  const targetViews = parseStatViews(statValue);
  const motionVal = useMotionValue(reduceMotion ? targetViews : 0);
  const [displayText, setDisplayText] = useState<string>(
    reduceMotion ? statValue : formatAnimatedStat(0, statValue, false)
  );

  useEffect(() => {
    if (reduceMotion) {
      setDisplayText(statValue);
      prevActiveIndexRef.current = activeIndex;
      return;
    }

    if (isDesktop && !isActive) {
      prevActiveIndexRef.current = activeIndex;
      return;
    }

    if (!isInView) {
      return;
    }

    let startViews = 0;
    if (isDesktop) {
      if (!hasAnimatedInitialRef.current || prevActiveIndexRef.current === activeIndex) {
        startViews = 0;
      } else {
        const prevProfile = clientProofProfiles[prevActiveIndexRef.current];
        startViews = prevProfile ? parseStatViews(prevProfile.statValue) : 0;
      }
      hasAnimatedInitialRef.current = true;
    } else {
      if (hasAnimatedInitialRef.current) return;
      hasAnimatedInitialRef.current = true;
      startViews = 0;
    }

    prevActiveIndexRef.current = activeIndex;
    motionVal.set(startViews);
    setDisplayText(formatAnimatedStat(startViews, statValue, false));

    const controls = animate(motionVal, targetViews, {
      duration: Math.min(1.1, Math.max(0.55, stepDurationSec * 0.85)),
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (latest) => {
        setDisplayText(formatAnimatedStat(latest, statValue, false));
      },
      onComplete: () => {
        setDisplayText(statValue);
      },
    });

    return () => controls.stop();
  }, [activeIndex, isActive, isDesktop, isInView, motionVal, reduceMotion, statValue, stepDurationSec, targetViews]);

  return (
    <span
      ref={spanRef}
      data-testid={isActive ? 'proof-active-stat-value' : undefined}
      aria-label={statValue}
      className="inline-flex items-baseline min-w-[3.4em] font-display font-bold tabular-nums text-[clamp(3rem,6.4vw,6.2rem)] leading-[0.9] tracking-[-0.03em] text-[#F1EEE7]"
    >
      <span className="sr-only">{statValue}</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        {displayText.split('').map((ch, idx) => (
          <span
            key={idx}
            className={`inline-flex justify-center ${getStatCharWidthClass(ch)}`}
          >
            {ch}
          </span>
        ))}
      </span>
    </span>
  );
};

interface ProofCardBodyProps {
  profile: ClientProofProfile;
  activeIndex: number;
  isActive: boolean;
  isDesktop: boolean;
  reduceMotion: boolean;
  stepDurationSec: number;
}

/** Displays a single verified client growth metric readout and Instagram reel CTA. */
const ProofCardBody: React.FC<ProofCardBodyProps> = ({
  profile,
  activeIndex,
  isActive,
  isDesktop,
  reduceMotion,
  stepDurationSec,
}) => {
  const { text: typedName, isTyping: isTypingName } = useSmartTypewriter(
    profile.clientName,
    reduceMotion,
    620,
    isDesktop
  );
  const { text: typedSummary, isTyping: isTypingSummary } = useSmartTypewriter(
    profile.summary,
    reduceMotion,
    980,
    isDesktop
  );

  return (
    <>
      <h3 className="font-display font-semibold text-[clamp(1.35rem,2.2vw,2.1rem)] tracking-tight text-[#F1EEE7] mb-3 break-words min-h-[1.3em]">
        <span className="sr-only">{profile.clientName}</span>
        <span aria-hidden="true">
          {typedName}
          {isDesktop && isTypingName && (
            <span className="inline-block w-[0.08em] h-[0.9em] ml-1 align-middle bg-[#F1EEE7] shadow-[0_0_8px_rgba(241,238,231,0.7)] animate-pulse" />
          )}
        </span>
      </h3>

      {/* Giant equal-spaced verified metric with bidirectional counting animation */}
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-4">
        <AnimatedStatValue
          statValue={profile.statValue}
          activeIndex={activeIndex}
          isActive={isActive}
          isDesktop={isDesktop}
          reduceMotion={reduceMotion}
          stepDurationSec={stepDurationSec}
        />
        <span className="font-display font-bold text-[clamp(3rem,6.4vw,6.2rem)] leading-[0.9] tracking-[-0.03em] uppercase text-[#F1EEE7]">
          {profile.statUnit}
        </span>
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

      {/* Grid-stacked invisible sizer reserves max summary height so CTA never shifts vertically */}
      <div className="grid max-w-[54ch] mb-6">
        <span className="sr-only">{profile.summary}</span>
        {isDesktop &&
          clientProofProfiles.map((p) => (
            <p
              key={p.id}
              aria-hidden="true"
              className="col-start-1 row-start-1 invisible pointer-events-none font-sans text-sm sm:text-base leading-relaxed"
            >
              {p.summary}
            </p>
          ))}
        <p
          aria-hidden="true"
          className="col-start-1 row-start-1 font-sans text-sm sm:text-base text-[#F1EEE7]/70 leading-relaxed"
        >
          {typedSummary}
          {isDesktop && isTypingSummary && (
            <span className="inline-block w-[0.12em] h-[1em] ml-0.5 align-text-bottom bg-[#F1EEE7] shadow-[0_0_8px_rgba(241,238,231,0.7)] animate-pulse" />
          )}
        </p>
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
          <span>Watch on Instagram</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </>
  );
};

export interface ProofClientCardProps {
  profile: ClientProofProfile;
  index: number;
  activeIndex: number;
  isDesktop: boolean;
  reduceMotion: boolean;
  stepDurationSec?: number;
}

/** Stationary smart-typewriting desktop readout / stacked mobile card for each client proof case. */
export const ProofClientCard: React.FC<ProofClientCardProps> = ({
  profile,
  index,
  activeIndex,
  isDesktop,
  reduceMotion,
  stepDurationSec = 1.25,
}) => {
  const isActive = index === activeIndex;

  if (!isDesktop) {
    return (
      <div className="min-w-0 py-6 border-b border-white/10 last:border-b-0">
        <ProofCardBody
          profile={profile}
          activeIndex={activeIndex}
          isActive={true}
          isDesktop={false}
          reduceMotion={reduceMotion}
          stepDurationSec={stepDurationSec}
        />
      </div>
    );
  }

  return (
    <div className="w-full min-w-0">
      <ProofCardBody
        profile={profile}
        activeIndex={activeIndex}
        isActive={isActive}
        isDesktop={true}
        reduceMotion={reduceMotion}
        stepDurationSec={stepDurationSec}
      />
    </div>
  );
};

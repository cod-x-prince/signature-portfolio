"use client";

import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { FilmGrainOverlay } from '@/components/shared/FilmGrainOverlay';

const WORDMARK = 'PARMBEER';
const LETTERS = WORDMARK.split('');
const CENTER_INDEX = (LETTERS.length - 1) / 2;
const PROBE_FONT_SIZE_PX = 100;

function getWordmarkPairKerning(index: number): string | undefined {
  if (index === 1) return '-0.025em'; // P -> A
  if (index === 2) return '-0.012em'; // A -> R
  return undefined;
}

interface FooterLetterProps {
  char: string;
  index: number;
  progress: MotionValue<number>;
  reduceMotion: boolean;
}

const FooterLetter: React.FC<FooterLetterProps> = ({
  char,
  index,
  progress,
  reduceMotion,
}) => {
  // Symmetric center-outward stagger with pronounced per-character delay, settling by 0.92
  const distanceRank = Math.floor(Math.abs(index - CENTER_INDEX));
  const start = 0.02 + distanceRank * 0.14;
  const end = Math.min(0.92, start + 0.48);
  const span = end - start;

  // Numeric eased keyframes -> independent per-letter spring -> percentage string
  const yPctRaw = useTransform(
    progress,
    [start, start + span * 0.25, start + span * 0.55, start + span * 0.82, end],
    [-112, -62, -24, -5, 0]
  );
  const smoothYPct = useSpring(yPctRaw, {
    stiffness: 105,
    damping: 22,
    mass: 0.48,
  });
  const y = useTransform(smoothYPct, (v) => `${v.toFixed(2)}%`);

  if (reduceMotion) {
    return (
      <span
        style={{
          marginLeft: getWordmarkPairKerning(index),
          clipPath: 'inset(0 -0.15em)',
        }}
        className="inline-flex items-center justify-center leading-[0.94] py-[0.03em] lg:py-0"
      >
        <span className="inline-block leading-[0.94]">{char}</span>
      </span>
    );
  }

  return (
    <span
      style={{
        marginLeft: getWordmarkPairKerning(index),
        clipPath: 'inset(0 -0.15em)',
      }}
      className="inline-flex items-center justify-center leading-[0.94] py-[0.03em] lg:py-0"
    >
      <motion.span
        style={{ y }}
        className="inline-block leading-[0.94] will-change-transform"
      >
        {char}
      </motion.span>
    </span>
  );
};

/**
 * Sticky bottom editorial wordmark (`PARMBEER`) whose individual glyphs sweep up
 * symmetrically from center outward using Framer Motion scroll progress.
 */
export const TypographyFooter: React.FC = () => {
  const footerRef = useRef<HTMLElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const [fittedFontSizePx, setFittedFontSizePx] = useState<number | null>(null);
  const reduceMotion = useReducedMotion() ?? false;

  // Measure tight-tracked Clash Display wordmark width at 100px so PARMBEER fills the slot cleanly without edge clipping
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const measureAndFit = () => {
      const container = slotRef.current ?? footerRef.current;
      const probe = probeRef.current;
      if (!container || !probe) return;

      const containerWidth = container.clientWidth;
      const probeWidth = probe.getBoundingClientRect().width;
      if (containerWidth > 0 && probeWidth > 0) {
        const nextSize = ((containerWidth * 0.95) / probeWidth) * PROBE_FONT_SIZE_PX;
        setFittedFontSizePx((prev) =>
          prev !== null && Math.abs(prev - nextSize) < 0.25 ? prev : nextSize
        );
      }
    };

    measureAndFit();

    let cancelled = false;
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(() => {
        if (!cancelled) measureAndFit();
      });
    }

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureAndFit) : null;
    if (footerRef.current) ro?.observe(footerRef.current);
    window.addEventListener('resize', measureAndFit, { passive: true });

    return () => {
      cancelled = true;
      ro?.disconnect();
      window.removeEventListener('resize', measureAndFit);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });

  return (
    <footer
      ref={footerRef}
      id="contact"
      role="contentinfo"
      aria-label="PARMBEER Footer"
      className="relative z-10 w-full bg-[#09090C] px-4 sm:px-6 lg:px-8 pt-0 pb-14 lg:pb-0 flex items-center justify-center overflow-hidden select-none"
    >
      <FilmGrainOverlay surface="dark" />
      {/* Off-screen measurement probe mirroring tight wordmark layout at 100px */}
      <span
        ref={probeRef}
        aria-hidden="true"
        style={{ fontSize: `${PROBE_FONT_SIZE_PX}px` }}
        className="pointer-events-none invisible fixed -top-[9999px] left-0 font-display font-bold leading-[0.94] tracking-[-0.032em] uppercase whitespace-nowrap inline-flex items-baseline"
      >
        {LETTERS.map((char, idx) => (
          <span
            key={`probe-${char}-${idx}`}
            style={{ marginLeft: getWordmarkPairKerning(idx) }}
            className="inline-block leading-[0.94] py-[0.03em] lg:py-0"
          >
            {char}
          </span>
        ))}
      </span>

      <div ref={slotRef} className="w-full flex items-center justify-center">
        <div
          aria-label={WORDMARK}
          style={
            fittedFontSizePx !== null
              ? { fontSize: `${fittedFontSizePx.toFixed(2)}px` }
              : undefined
          }
          className="w-full font-display font-bold text-[clamp(3.8rem,20vw,34rem)] leading-[0.94] tracking-[-0.032em] uppercase text-[#F1EEE7] whitespace-nowrap flex items-center justify-center lg:-mt-[0.10em] lg:-mb-[0.12em]"
        >
          <span className="sr-only">{WORDMARK}</span>
          <span aria-hidden="true" className="inline-flex items-baseline justify-center">
            {LETTERS.map((char, idx) => (
              <FooterLetter
                key={`${char}-${idx}`}
                char={char}
                index={idx}
                progress={scrollYProgress}
                reduceMotion={reduceMotion}
              />
            ))}
          </span>
        </div>
      </div>

      <a
        href="/faq"
        className="absolute bottom-3 right-4 sm:right-6 lg:right-8 z-20 font-mono text-[10px] tracking-[0.2em] uppercase text-[#F1EEE7]/40 hover:text-[#F1EEE7]/85 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F1EEE7]/50 rounded px-1.5 py-0.5"
      >
        FAQ
      </a>
    </footer>
  );
};

export default TypographyFooter;

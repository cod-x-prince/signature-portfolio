"use client";

import React, { useRef, useEffect, useCallback, useId } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { siteConfig } from '@/content/site';
import styles from './LiquidEditorialCta.module.css';

interface LiquidEditorialCtaProps {
  className?: string;
  label?: string;
  href?: string;
  openInNewTab?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  surface?: 'dark' | 'light';
  compact?: boolean;
  tabIndex?: number;
  testId?: string;
  srContext?: string;
}

/**
 * Generates an organic diagonal wave path sweeping across the CTA capsule.
 * - Leading edge is a smooth, continuous, tilted S-curve wave.
 * - Tilted diagonally from bottom-left to top-right to match the arrow and reading trajectory.
 * - Hermite smoothstep velocity ensures natural fluid acceleration and deceleration.
 */
function generateDiagonalWavePath(w: number, h: number, p: number): string {
  if (p <= 0.0001) return 'M 0 0';
  if (p >= 0.9999) {
    return `M -40 -40 L ${w + 40} -40 L ${w + 40} ${h + 40} L -40 ${h + 40} Z`;
  }

  // Horizontal sweep bounds: completely clear of button at p=0 and p=1
  const xStart = -80;
  const xEnd = w + 80;
  const xBase = xStart + p * (xEnd - xStart);

  // Calculates the horizontal position of the organic curved wave front at vertical pos y
  function waveX(y: number): number {
    const yNorm = (y - h / 2) / (h / 2); // -1.0 at top edge, +1.0 at bottom edge
    // Diagonal tilt: enters bottom-left first, sweeping diagonally to top-right
    const tilt = 22 * yNorm;
    // Organic liquid wave undulation with primary and secondary fluid harmonics
    const wave =
      18 * Math.sin(yNorm * Math.PI * 0.9 + p * 2.6) +
      6 * Math.cos(yNorm * Math.PI * 1.8 - p * 1.6);
    return xBase + tilt + wave;
  }

  const yMin = -40;
  const yMax = h + 40;
  const N = 24;
  const wavePoints: { x: number; y: number }[] = [];

  // Sample points traversing upwards from bottom (yMax) to top (yMin)
  for (let i = 0; i <= N; i++) {
    const y = yMax - (i * (yMax - yMin)) / N;
    const x = waveX(y);
    wavePoints.push({ x, y });
  }

  // Construct closed SVG path:
  // Left-anchored ribbon bounded by the organic wave front on the right
  let d = `M -40 ${yMin.toFixed(2)} L -40 ${yMax.toFixed(2)} L ${wavePoints[0].x.toFixed(
    2
  )} ${yMax.toFixed(2)}`;

  for (let i = 0; i < wavePoints.length - 1; i++) {
    const p0 = wavePoints[Math.max(0, i - 1)];
    const p1 = wavePoints[i];
    const p2 = wavePoints[i + 1];
    const p3 = wavePoints[Math.min(wavePoints.length - 1, i + 2)];

    // Catmull-Rom to Cubic Bezier control points
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(
      2
    )} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }

  d += ` L -40 ${yMin.toFixed(2)} Z`;
  return d;
}

export const LiquidEditorialCta: React.FC<LiquidEditorialCtaProps> = ({
  className = '',
  label = "Let's talk about your content",
  href = siteConfig.bookingUrl,
  openInNewTab = true,
  onClick,
  disabled = false,
  surface = 'dark',
  compact = false,
  tabIndex,
  testId,
  srContext = 'opens booking page in a new window',
}) => {
  const rawId = useId();
  const clipId = `liquid-wave-clip-${rawId.replace(/[^a-zA-Z0-9-_]/g, '')}`;

  const interactiveRef = useRef<HTMLAnchorElement | HTMLButtonElement | null>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const baseArrowRef = useRef<SVGSVGElement>(null);
  const liquidArrowRef = useRef<SVGSVGElement>(null);
  const animIdRef = useRef<number | null>(null);

  // Pure ref-based state: ZERO React rerenders during hover cycle
  const progressRef = useRef<number>(0);
  const targetProgressRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const prefersReducedMotion = useReducedMotion();
  const isReducedMotionRef = useRef<boolean>(prefersReducedMotion);

  useEffect(() => {
    isReducedMotionRef.current = prefersReducedMotion;
  }, [prefersReducedMotion]);

  const updateVisuals = useCallback((p: number) => {
    if (!interactiveRef.current || !pathRef.current) return;
    const rect = interactiveRef.current.getBoundingClientRect();
    const w = rect.width || 264;
    const h = rect.height || 50;

    // Hermite smoothstep easing for silky acceleration and deceleration
    const easedP = p * p * (3 - 2 * p);

    const d = generateDiagonalWavePath(w, h, easedP);
    pathRef.current.setAttribute('d', d);

    // Subtle 3.5px diagonal arrow movement in sync with wave progression
    const arrowShift = 3.5 * easedP;
    const arrowTransform = `translate(${arrowShift.toFixed(2)}px, ${(-arrowShift).toFixed(2)}px)`;
    if (baseArrowRef.current) {
      baseArrowRef.current.style.transform = arrowTransform;
    }
    if (liquidArrowRef.current) {
      liquidArrowRef.current.style.transform = arrowTransform;
    }
  }, []);

  const animateRef = useRef<(now: number) => void>(() => {});

  const animate = useCallback(
    (now: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = now;
      const dt = Math.min(0.05, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;

      const target = targetProgressRef.current;
      const current = progressRef.current;

      // Entrance duration: ~540ms (speed 1.85); Exit duration: ~420ms (speed 2.38)
      const speed = target > current ? 1.85 : 2.38;

      let nextP = current;
      if (current < target) {
        nextP = Math.min(target, current + dt * speed);
      } else if (current > target) {
        nextP = Math.max(target, current - dt * speed);
      }

      progressRef.current = nextP;
      updateVisuals(nextP);

      if (Math.abs(nextP - target) > 0.0005) {
        animIdRef.current = requestAnimationFrame((t) => animateRef.current(t));
      } else {
        progressRef.current = target;
        updateVisuals(target);
        animIdRef.current = null;
        lastTimeRef.current = 0;
      }
    },
    [updateVisuals]
  );

  useEffect(() => {
    animateRef.current = animate;
  }, [animate]);

  const startAnimation = useCallback(
    (target: number) => {
      targetProgressRef.current = target;

      if (isReducedMotionRef.current) {
        progressRef.current = target;
        updateVisuals(target);
        return;
      }

      if (!animIdRef.current) {
        lastTimeRef.current = 0;
        animIdRef.current = requestAnimationFrame(animate);
      }
    },
    [animate, updateVisuals]
  );

  const handlePointerEnter = useCallback(() => {
    startAnimation(1.0);
  }, [startAnimation]);

  const handlePointerLeave = useCallback(() => {
    startAnimation(0.0);
  }, [startAnimation]);

  const handleFocus = useCallback(() => {
    startAnimation(1.0);
  }, [startAnimation]);

  const handleBlur = useCallback(() => {
    startAnimation(0.0);
  }, [startAnimation]);

  // Clean up RAF on unmount
  useEffect(() => {
    return () => {
      if (animIdRef.current) {
        cancelAnimationFrame(animIdRef.current);
      }
    };
  }, []);

  const sharedClassName = `${styles.liquidButton} ${
    surface === 'light' ? styles.liquidButtonLight : ''
  } ${compact ? styles.liquidButtonCompact : ''} ${className}`;

  const innerContent = (
    <>
      {/* Layer 1: Outlined Base */}
      <div className={styles.baseContent} aria-hidden="true">
        <span className={styles.label}>{label}</span>
        <svg
          ref={baseArrowRef}
          className={styles.arrow}
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3.5 10.5L10.5 3.5M10.5 3.5H4.5M10.5 3.5V9.5" />
        </svg>
      </div>

      {/* Layer 2: Organic Liquid Reveal Layer */}
      <div
        className={`${styles.liquidLayer} ${
          surface === 'light' ? styles.liquidLayerAccent : ''
        } ${compact ? styles.liquidLayerCompact : ''}`}
        aria-hidden="true"
        style={{
          clipPath: `url(#${clipId})`,
          WebkitClipPath: `url(#${clipId})`,
        }}
      >
        <span className={styles.labelCharcoal}>{label}</span>
        <svg
          ref={liquidArrowRef}
          className={`${styles.arrow} ${styles.arrowCharcoal}`}
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3.5 10.5L10.5 3.5M10.5 3.5H4.5M10.5 3.5V9.5" />
        </svg>
      </div>

      {/* Screen Reader Accessible Foreground Label */}
      <span className="sr-only">
        {label}
        {srContext ? ` (${srContext})` : ''}
      </span>
    </>
  );

  return (
    <div className={styles.ctaWrapper}>
      {/* Hidden SVG with dynamic organic clipPath definition */}
      <svg
        className={styles.clipSvg}
        aria-hidden="true"
        width="0"
        height="0"
      >
        <defs>
          <clipPath id={clipId}>
            <path ref={pathRef} d="" />
          </clipPath>
        </defs>
      </svg>

      {onClick ? (
        <button
          ref={(el) => {
            interactiveRef.current = el;
          }}
          type="button"
          disabled={disabled}
          data-testid={testId}
          tabIndex={tabIndex}
          className={sharedClassName}
          data-cursor="open"
          onClick={onClick}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onFocus={handleFocus}
          onBlur={handleBlur}
        >
          {innerContent}
        </button>
      ) : (
        <a
          ref={(el) => {
            interactiveRef.current = el;
          }}
          data-testid={testId}
          href={href}
          target={openInNewTab ? '_blank' : undefined}
          rel={openInNewTab ? 'noopener noreferrer' : undefined}
          tabIndex={tabIndex}
          className={sharedClassName}
          data-cursor="open"
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onFocus={handleFocus}
          onBlur={handleBlur}
        >
          {innerContent}
        </a>
      )}
    </div>
  );
};

export default LiquidEditorialCta;

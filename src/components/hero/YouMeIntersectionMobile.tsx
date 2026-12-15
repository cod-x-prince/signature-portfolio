"use client";

import React from 'react';
import { motion } from 'framer-motion';
import {
  YOU_STRENGTHS,
  ME_CONTRIBUTIONS,
  type AnimationPhase,
} from './types';
import { YouMeOutcomeList, type YouMeOutcomeConfig } from './YouMeIntersectionShared';
import styles from './YouMeHero.module.css';

const MOBILE_OUTCOMES: readonly YouMeOutcomeConfig[] = [
  { id: 'mobile-outcome-visibility', y: 265, tStart: 6.80, tEnd: 7.20 },
  { id: 'mobile-outcome-trust', y: 320, tStart: 7.25, tEnd: 7.65 },
  { id: 'mobile-outcome-sales', y: 375, tStart: 7.70, tEnd: 8.10 },
];

interface YouMeIntersectionMobileProps {
  phase: AnimationPhase;
}

export const YouMeIntersectionMobile: React.FC<YouMeIntersectionMobileProps> = ({
  phase,
}) => {
  // ──────────────────────────────────────────────────────────────────────────
  // MOBILE GEOMETRY (viewBox: 0 0 520 640)
  // Radius: r = 205. cy = 320.
  // Final converged state: Circle 1 at 145, Circle 2 at 375, overlap = 180px wide.
  // Initial apart state: Circle 1 at 48, Circle 2 at 472.
  // Visible gap: (472 - 205) - (48 + 205) = 267 - 253 = 14px gap.
  // Convergence travel: deltaX = 97px (Circle 1: +97, Circle 2: -97).
  // ──────────────────────────────────────────────────────────────────────────
  const r = 205;
  const cy = 320;
  const c1Apart = 48;
  const c2Apart = 472;
  const c1Converged = 145;
  const c2Converged = 375;
  const lensCenter = 260;
  const deltaX = 97;
  const listOffset = 45;
  const youListX = c1Apart - listOffset; // 3
  const meListX = c2Apart + listOffset; // 517
  const youHeadingApart = c1Apart;
  const meHeadingApart = c2Apart;
  const youHeadingConverged = c1Converged - listOffset; // 100
  const meHeadingConverged = c2Converged + listOffset; // 420

  const FORWARD_DURATION = 13.9;

  return (
    <div className={styles.mobileCanvasWrapper}>
      <svg
        viewBox="0 0 520 640"
        className={styles.mobileSvg}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        shapeRendering="geometricPrecision"
        textRendering="geometricPrecision"
      >
        <defs>
          {/* Subtle radial depth inside YOU circle */}
          <radialGradient id="youMobileInnerDepth" cx="45%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#13131A" stopOpacity="0.88" />
            <stop offset="75%" stopColor="#0D0D12" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#09090C" stopOpacity="1" />
          </radialGradient>

          {/* Royal white gradient fill for ME circle */}
          <radialGradient id="meMobileIvoryFill" cx="45%" cy="40%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="65%" stopColor="#FAF9F6" stopOpacity="1" />
            <stop offset="100%" stopColor="#EFECE6" stopOpacity="1" />
          </radialGradient>

          {/* Phase 03: Controlled circular mask expanding from ME center */}
          <clipPath id="meMobileIvoryFillClip">
            <motion.circle
              cx={c2Apart}
              cy={cy}
              initial={{ r: 0 }}
              animate={
                phase === 'reduced'
                  ? { r: r, transition: { duration: 0 } }
                  : phase === 'forward'
                  ? {
                      r: [0, 0, r, r],
                      transition: {
                        duration: FORWARD_DURATION,
                        times: [0, 4.35 / FORWARD_DURATION, 4.95 / FORWARD_DURATION, 1],
                        ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                      },
                    }
                  : phase === 'resetting'
                  ? {
                      r: 0,
                      transition: { duration: 0.45, delay: 0.20, ease: 'easeInOut' },
                    }
                  : { r: 0 }
              }
            />
          </clipPath>

          {/* Deep trust-blue lens base (sapphire/cobalt) */}
          <radialGradient id="lensMobileBaseGradient" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="#0E2A5C" stopOpacity="0.98" />
            <stop offset="65%" stopColor="#0A1F47" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#06132E" stopOpacity="1" />
          </radialGradient>

          <filter id="mobileIntersectionEdgeGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="8" result="blurOuter" />
            <feMerge>
              <feMergeNode in="blurOuter" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Synchronous hardware-accelerated clips for mobile lens */}
          <clipPath id="mobileCircle1Clip">
            <motion.circle
              cx={c1Apart}
              cy={cy}
              r={r}
              initial={{ cx: c1Apart }}
              animate={
                phase === 'reduced'
                  ? { cx: c1Converged, transition: { duration: 0 } }
                  : phase === 'forward'
                  ? {
                      cx: [c1Apart, c1Apart, c1Converged, c1Converged],
                      transition: {
                        duration: FORWARD_DURATION,
                        times: [0, 5.80 / FORWARD_DURATION, 6.95 / FORWARD_DURATION, 1],
                        ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                      },
                    }
                  : phase === 'resetting'
                  ? {
                      cx: c1Apart,
                      transition: {
                        duration: 0.80,
                        delay: 0.10,
                        ease: [0.16, 1, 0.3, 1],
                      },
                    }
                  : { cx: c1Apart }
              }
            />
          </clipPath>

          <clipPath id="mobileCircle2Clip">
            <motion.circle
              cx={c2Apart}
              cy={cy}
              r={r}
              initial={{ cx: c2Apart }}
              animate={
                phase === 'reduced'
                  ? { cx: c2Converged, transition: { duration: 0 } }
                  : phase === 'forward'
                  ? {
                      cx: [c2Apart, c2Apart, c2Converged, c2Converged],
                      transition: {
                        duration: FORWARD_DURATION,
                        times: [0, 5.80 / FORWARD_DURATION, 6.95 / FORWARD_DURATION, 1],
                        ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                      },
                    }
                  : phase === 'resetting'
                  ? {
                      cx: c2Apart,
                      transition: {
                        duration: 0.80,
                        delay: 0.10,
                        ease: [0.16, 1, 0.3, 1],
                      },
                    }
                  : { cx: c2Apart }
              }
            />
          </clipPath>
        </defs>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* PHASE 01 & 02: CENTRAL × SYMBOL (MOBILE)                           */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <motion.g
          id="multiply-symbol-mobile-group"
          initial={{ x: 260, y: cy, scale: 0.7, opacity: 0 }}
          animate={
            phase === 'reduced'
              ? { opacity: 0, display: 'none', transition: { duration: 0 } }
              : phase === 'forward'
              ? {
                  x: 260,
                  y: cy,
                  opacity: [0, 0, 0.85, 0.85, 0, 0],
                  scale: [0.7, 0.7, 1.35, 1.35, 0.35, 0.35],
                  transition: {
                    duration: FORWARD_DURATION,
                    times: [
                      0,
                      0.85 / FORWARD_DURATION,
                      1.15 / FORWARD_DURATION,
                      2.40 / FORWARD_DURATION,
                      2.95 / FORWARD_DURATION,
                      1,
                    ],
                    ease: ['linear', [0.16, 1, 0.3, 1], 'linear', [0.16, 1, 0.3, 1], 'linear'],
                  },
                }
              : phase === 'resetting'
              ? {
                  opacity: 0,
                  scale: 0.35,
                  transition: { duration: 0.25 },
                }
              : { opacity: 0, scale: 0.35 }
          }
          style={{ transformOrigin: '0px 0px' }}
        >
          <text
            x={0}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            className={styles.mobileCircleHeading}
            fill="rgba(241, 238, 231, 0.65)"
          >
            ×
          </text>
        </motion.g>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* LEFT CIRCLE GROUP: YOU (MOBILE)                                    */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <motion.g
          id="circle-you-mobile-group"
          initial={{ x: 0 }}
          animate={
            phase === 'reduced'
              ? { x: deltaX, transition: { duration: 0 } }
              : phase === 'forward'
              ? {
                  x: [0, 0, deltaX, deltaX],
                  transition: {
                    duration: FORWARD_DURATION,
                    times: [0, 5.80 / FORWARD_DURATION, 6.95 / FORWARD_DURATION, 1],
                    ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                  },
                }
              : phase === 'resetting'
              ? {
                  x: 0,
                  transition: {
                    duration: 0.80,
                    delay: 0.10,
                    ease: [0.16, 1, 0.3, 1],
                  },
                }
              : { x: 0 }
          }
        >
          {/* Depth fill */}
          <motion.circle
            cx={c1Apart}
            cy={cy}
            r={r}
            fill="url(#youMobileInnerDepth)"
            initial={{ opacity: 0 }}
            animate={
              phase === 'reduced'
                ? { opacity: 1, transition: { duration: 0 } }
                : phase === 'forward'
                ? {
                    opacity: [0, 0, 1, 1],
                    transition: {
                      duration: FORWARD_DURATION,
                      times: [0, 4.35 / FORWARD_DURATION, 4.95 / FORWARD_DURATION, 1],
                      ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                    },
                  }
                : phase === 'resetting'
                ? { opacity: 0, transition: { duration: 0.40, delay: 0.20 } }
                : { opacity: 0 }
            }
          />

          {/* Outline */}
          <motion.circle
            cx={c1Apart}
            cy={cy}
            r={r}
            stroke="#FAF9F6"
            strokeWidth="1.6"
            strokeOpacity="0.45"
            strokeLinecap="butt"
            transform={`rotate(-90 ${c1Apart} ${cy})`}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={
              phase === 'reduced'
                ? { pathLength: 1, opacity: 0.45, transition: { duration: 0 } }
                : phase === 'forward'
                ? {
                    pathLength: [0, 0, 1, 1],
                    opacity: [0, 0, 0.45, 0.45],
                    transition: {
                      duration: FORWARD_DURATION,
                      times: [0, 3.35 / FORWARD_DURATION, 4.40 / FORWARD_DURATION, 1],
                      ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                    },
                  }
                : phase === 'resetting'
                ? {
                    pathLength: 0,
                    opacity: 0,
                    transition: { duration: 0.50, delay: 0.20, ease: 'easeInOut' },
                  }
                : { pathLength: 0, opacity: 0 }
            }
          />

          {/* 4 Strengths */}
          <g id="you-strengths-mobile-list">
            {YOU_STRENGTHS.map((strength, index) => {
              const itemY = 278 + index * 34;
              const itemStart = 4.70 + index * 0.09;
              const timeStart = itemStart / FORWARD_DURATION;
              const timeEnd = (itemStart + 0.30) / FORWARD_DURATION;

              return (
                <motion.text
                  key={strength}
                  x={youListX}
                  y={itemY}
                  textAnchor="middle"
                  className={styles.mobileCircleListItemYou}
                  fill="rgba(241, 238, 231, 0.85)"
                  initial={{ opacity: 0, y: 5 }}
                  animate={
                    phase === 'reduced'
                      ? { opacity: 0.85, y: 0, transition: { duration: 0 } }
                      : phase === 'forward'
                      ? {
                          opacity: [0, 0, 0.85, 0.85],
                          y: [5, 5, 0, 0],
                          transition: {
                            duration: FORWARD_DURATION,
                            times: [0, timeStart, timeEnd, 1],
                            ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                          },
                        }
                      : phase === 'resetting'
                      ? { opacity: 0, y: 3, transition: { duration: 0.25, delay: 0.10 } }
                      : { opacity: 0, y: 5 }
                  }
                >
                  {strength}
                </motion.text>
              );
            })}
          </g>
        </motion.g>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* RIGHT CIRCLE GROUP: ME (MOBILE)                                    */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <motion.g
          id="circle-me-mobile-group"
          initial={{ x: 0 }}
          animate={
            phase === 'reduced'
              ? { x: -deltaX, transition: { duration: 0 } }
              : phase === 'forward'
              ? {
                  x: [0, 0, -deltaX, -deltaX],
                  transition: {
                    duration: FORWARD_DURATION,
                    times: [0, 5.80 / FORWARD_DURATION, 6.95 / FORWARD_DURATION, 1],
                    ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                  },
                }
              : phase === 'resetting'
              ? {
                  x: 0,
                  transition: {
                    duration: 0.80,
                    delay: 0.10,
                    ease: [0.16, 1, 0.3, 1],
                  },
                }
              : { x: 0 }
          }
        >
          {/* Ivory fill */}
          <circle
            cx={c2Apart}
            cy={cy}
            r={r}
            fill="url(#meMobileIvoryFill)"
            clipPath="url(#meMobileIvoryFillClip)"
          />

          {/* Outline */}
          <motion.circle
            cx={c2Apart}
            cy={cy}
            r={r}
            stroke="#151515"
            strokeWidth="1.6"
            strokeOpacity="0.55"
            strokeLinecap="butt"
            transform={`rotate(-90 ${c2Apart} ${cy})`}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={
              phase === 'reduced'
                ? { pathLength: 1, opacity: 0.55, transition: { duration: 0 } }
                : phase === 'forward'
                ? {
                    pathLength: [0, 0, 1, 1],
                    opacity: [0, 0, 0.55, 0.55],
                    transition: {
                      duration: FORWARD_DURATION,
                      times: [0, 3.50 / FORWARD_DURATION, 4.55 / FORWARD_DURATION, 1],
                      ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                    },
                  }
                : phase === 'resetting'
                ? {
                    pathLength: 0,
                    opacity: 0,
                    transition: { duration: 0.50, delay: 0.20, ease: 'easeInOut' },
                  }
                : { pathLength: 0, opacity: 0 }
            }
          />

          {/* ME Inner hairline */}
          <motion.circle
            cx={c2Apart}
            cy={cy}
            r={r}
            stroke="rgba(21, 21, 21, 0.18)"
            strokeWidth="1.4"
            initial={{ opacity: 0 }}
            animate={
              phase === 'reduced'
                ? { opacity: 1, transition: { duration: 0 } }
                : phase === 'forward'
                ? {
                    opacity: [0, 0, 1, 1],
                    transition: {
                      duration: FORWARD_DURATION,
                      times: [0, 4.70 / FORWARD_DURATION, 5.20 / FORWARD_DURATION, 1],
                      ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                    },
                  }
                : phase === 'resetting'
                ? { opacity: 0, transition: { duration: 0.35, delay: 0.20 } }
                : { opacity: 0 }
            }
          />

          {/* 4 Contributions */}
          <g id="me-contributions-mobile-list">
            {ME_CONTRIBUTIONS.map((contrib, index) => {
              const itemY = 278 + index * 34;
              const itemStart = 4.85 + index * 0.09;
              const timeStart = itemStart / FORWARD_DURATION;
              const timeEnd = (itemStart + 0.30) / FORWARD_DURATION;
              const isLongText = contrib.length > 15;

              return (
                <motion.text
                  key={contrib}
                  x={meListX}
                  y={itemY}
                  textAnchor="middle"
                  className={
                    isLongText
                      ? styles.mobileCircleListItemMeCompact
                      : styles.mobileCircleListItemMe
                  }
                  fill="rgba(17, 17, 17, 0.88)"
                  initial={{ opacity: 0, y: 5 }}
                  animate={
                    phase === 'reduced'
                      ? { opacity: 0.88, y: 0, transition: { duration: 0 } }
                      : phase === 'forward'
                      ? {
                          opacity: [0, 0, 0.88, 0.88],
                          y: [5, 5, 0, 0],
                          transition: {
                            duration: FORWARD_DURATION,
                            times: [0, timeStart, timeEnd, 1],
                            ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                          },
                        }
                      : phase === 'resetting'
                      ? { opacity: 0, y: 3, transition: { duration: 0.25, delay: 0.10 } }
                      : { opacity: 0, y: 5 }
                  }
                >
                  {contrib}
                </motion.text>
              );
            })}
          </g>
        </motion.g>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* UNIFIED YOU WORDMARK HEADING (MOBILE)                              */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <motion.g
          id="you-mobile-wordmark-group"
          initial={{ x: 165, y: cy, scale: 1.35, opacity: 1 }}
          animate={
            phase === 'reduced'
              ? { x: youHeadingConverged, y: 195, scale: 1, opacity: 1, transition: { duration: 0 } }
              : phase === 'forward'
              ? {
                  x: [165, 165, youHeadingApart, youHeadingApart, youHeadingConverged, youHeadingConverged],
                  y: [cy, cy, 195, 195, 195, 195],
                  scale: [1.35, 1.35, 1.0, 1.0, 1.0, 1.0],
                  opacity: [1, 1, 1, 1, 1, 1],
                  transition: {
                    duration: FORWARD_DURATION,
                    times: [0, 2.40 / FORWARD_DURATION, 3.30 / FORWARD_DURATION, 5.80 / FORWARD_DURATION, 6.95 / FORWARD_DURATION, 1],
                    ease: ['linear', [0.16, 1, 0.3, 1], 'linear', [0.16, 1, 0.3, 1], 'linear'],
                  },
                }
              : phase === 'resetting'
              ? {
                  x: 165,
                  y: cy,
                  scale: 1.35,
                  opacity: 1,
                  transition: {
                    duration: 0.90,
                    delay: 0.20,
                    ease: [0.16, 1, 0.3, 1],
                  },
                }
              : { x: 165, y: cy, scale: 1.35, opacity: 1 }
          }
          style={{ transformOrigin: '0px 0px' }}
        >
          {/* Y */}
          <motion.text
            x={-30}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            className={styles.mobileCircleHeading}
            fill="#FAF9F6"
            initial={{ opacity: 0, y: 8 }}
            animate={
              phase === 'reduced'
                ? { opacity: 1, y: 0, transition: { duration: 0 } }
                : phase === 'forward'
                ? {
                    opacity: [0, 0, 1, 1],
                    y: [8, 8, 0, 0],
                    transition: {
                      duration: FORWARD_DURATION,
                      times: [0, 0.10 / FORWARD_DURATION, 0.35 / FORWARD_DURATION, 1],
                      ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                    },
                  }
                : phase === 'resetting'
                ? {
                    opacity: [1, 1, 0],
                    y: 0,
                    transition: {
                      duration: 1.8,
                      times: [0, 0.72, 1],
                      ease: 'easeInOut',
                    },
                  }
                : { opacity: 0, y: 8 }
            }
          >
            Y
          </motion.text>

          {/* O */}
          <motion.text
            x={0}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            className={styles.mobileCircleHeading}
            fill="#FAF9F6"
            initial={{ opacity: 0, y: 8 }}
            animate={
              phase === 'reduced'
                ? { opacity: 1, y: 0, transition: { duration: 0 } }
                : phase === 'forward'
                ? {
                    opacity: [0, 0, 1, 1],
                    y: [8, 8, 0, 0],
                    transition: {
                      duration: FORWARD_DURATION,
                      times: [0, 0.35 / FORWARD_DURATION, 0.60 / FORWARD_DURATION, 1],
                      ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                    },
                  }
                : phase === 'resetting'
                ? {
                    opacity: [1, 1, 0],
                    y: 0,
                    transition: {
                      duration: 1.8,
                      times: [0, 0.72, 1],
                      ease: 'easeInOut',
                    },
                  }
                : { opacity: 0, y: 8 }
            }
          >
            O
          </motion.text>

          {/* U */}
          <motion.text
            x={30}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            className={styles.mobileCircleHeading}
            fill="#FAF9F6"
            initial={{ opacity: 0, y: 8 }}
            animate={
              phase === 'reduced'
                ? { opacity: 1, y: 0, transition: { duration: 0 } }
                : phase === 'forward'
                ? {
                    opacity: [0, 0, 1, 1],
                    y: [8, 8, 0, 0],
                    transition: {
                      duration: FORWARD_DURATION,
                      times: [0, 0.60 / FORWARD_DURATION, 0.85 / FORWARD_DURATION, 1],
                      ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                    },
                  }
                : phase === 'resetting'
                ? {
                    opacity: [1, 1, 0],
                    y: 0,
                    transition: {
                      duration: 1.8,
                      times: [0, 0.72, 1],
                      ease: 'easeInOut',
                    },
                  }
                : { opacity: 0, y: 8 }
            }
          >
            U
          </motion.text>

          {/* Hairline Divider */}
          <motion.line
            x1={-22}
            y1={20}
            x2={22}
            y2={20}
            stroke="rgba(241, 238, 231, 0.28)"
            strokeWidth="1"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={
              phase === 'reduced'
                ? { scaleX: 1, opacity: 0.28, transition: { duration: 0 } }
                : phase === 'forward'
                ? {
                    scaleX: [0, 0, 1, 1],
                    opacity: [0, 0, 0.28, 0.28],
                    transition: {
                      duration: FORWARD_DURATION,
                      times: [0, 3.20 / FORWARD_DURATION, 3.50 / FORWARD_DURATION, 1],
                      ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                    },
                  }
                : phase === 'resetting'
                ? { scaleX: 0, opacity: 0, transition: { duration: 0.25 } }
                : { scaleX: 0, opacity: 0 }
            }
          />
        </motion.g>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* UNIFIED ME WORDMARK HEADING (MOBILE)                               */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <motion.g
          id="me-mobile-wordmark-group"
          initial={{ x: 355, y: cy, scale: 1.35, opacity: 1 }}
          animate={
            phase === 'reduced'
              ? { x: meHeadingConverged, y: 195, scale: 1, opacity: 1, transition: { duration: 0 } }
              : phase === 'forward'
              ? {
                  x: [355, 355, meHeadingApart, meHeadingApart, meHeadingConverged, meHeadingConverged],
                  y: [cy, cy, 195, 195, 195, 195],
                  scale: [1.35, 1.35, 1.0, 1.0, 1.0, 1.0],
                  opacity: [1, 1, 1, 1, 1, 1],
                  transition: {
                    duration: FORWARD_DURATION,
                    times: [0, 2.40 / FORWARD_DURATION, 3.30 / FORWARD_DURATION, 5.80 / FORWARD_DURATION, 6.95 / FORWARD_DURATION, 1],
                    ease: ['linear', [0.16, 1, 0.3, 1], 'linear', [0.16, 1, 0.3, 1], 'linear'],
                  },
                }
              : phase === 'resetting'
              ? {
                  x: 355,
                  y: cy,
                  scale: 1.35,
                  opacity: 1,
                  transition: {
                    duration: 0.90,
                    delay: 0.20,
                    ease: [0.16, 1, 0.3, 1],
                  },
                }
              : { x: 355, y: cy, scale: 1.35, opacity: 1 }
          }
          style={{ transformOrigin: '0px 0px' }}
        >
          {/* M */}
          <motion.text
            x={-18}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            className={styles.mobileCircleHeading}
            initial={{ opacity: 0, y: 8, fill: '#FAF9F6' }}
            animate={
              phase === 'reduced'
                ? { opacity: 1, y: 0, fill: '#09090C', transition: { duration: 0 } }
                : phase === 'forward'
                ? {
                    opacity: [0, 0, 1, 1],
                    y: [8, 8, 0, 0],
                    fill: ['#FAF9F6', '#FAF9F6', '#09090C', '#09090C'],
                    transition: {
                      duration: FORWARD_DURATION,
                      opacity: {
                        duration: FORWARD_DURATION,
                        times: [0, 1.15 / FORWARD_DURATION, 1.40 / FORWARD_DURATION, 1],
                        ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                      },
                      y: {
                        duration: FORWARD_DURATION,
                        times: [0, 1.15 / FORWARD_DURATION, 1.40 / FORWARD_DURATION, 1],
                        ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                      },
                      fill: {
                        duration: FORWARD_DURATION,
                        times: [0, 4.35 / FORWARD_DURATION, 4.85 / FORWARD_DURATION, 1],
                        ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                      },
                    },
                  }
                : phase === 'resetting'
                ? {
                    opacity: [1, 1, 0],
                    fill: ['#09090C', '#FAF9F6', '#FAF9F6'],
                    y: 0,
                    transition: {
                      duration: 1.8,
                      times: [0, 0.72, 1],
                      fill: { duration: 0.45, ease: 'easeOut' },
                      opacity: { duration: 1.8, times: [0, 0.72, 1], ease: 'easeInOut' },
                    },
                  }
                : { opacity: 0, y: 8, fill: '#FAF9F6' }
            }
          >
            M
          </motion.text>

          {/* E */}
          <motion.text
            x={18}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            className={styles.mobileCircleHeading}
            initial={{ opacity: 0, y: 8, fill: '#FAF9F6' }}
            animate={
              phase === 'reduced'
                ? { opacity: 1, y: 0, fill: '#09090C', transition: { duration: 0 } }
                : phase === 'forward'
                ? {
                    opacity: [0, 0, 1, 1],
                    y: [8, 8, 0, 0],
                    fill: ['#FAF9F6', '#FAF9F6', '#09090C', '#09090C'],
                    transition: {
                      duration: FORWARD_DURATION,
                      opacity: {
                        duration: FORWARD_DURATION,
                        times: [0, 1.40 / FORWARD_DURATION, 1.65 / FORWARD_DURATION, 1],
                        ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                      },
                      y: {
                        duration: FORWARD_DURATION,
                        times: [0, 1.40 / FORWARD_DURATION, 1.65 / FORWARD_DURATION, 1],
                        ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                      },
                      fill: {
                        duration: FORWARD_DURATION,
                        times: [0, 4.35 / FORWARD_DURATION, 4.85 / FORWARD_DURATION, 1],
                        ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                      },
                    },
                  }
                : phase === 'resetting'
                ? {
                    opacity: [1, 1, 0],
                    fill: ['#09090C', '#FAF9F6', '#FAF9F6'],
                    y: 0,
                    transition: {
                      duration: 1.8,
                      times: [0, 0.72, 1],
                      fill: { duration: 0.45, ease: 'easeOut' },
                      opacity: { duration: 1.8, times: [0, 0.72, 1], ease: 'easeInOut' },
                    },
                  }
                : { opacity: 0, y: 8, fill: '#FAF9F6' }
            }
          >
            E
          </motion.text>

          {/* Hairline Divider */}
          <motion.line
            x1={-20}
            y1={20}
            x2={20}
            y2={20}
            stroke="rgba(17, 17, 17, 0.22)"
            strokeWidth="1"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={
              phase === 'reduced'
                ? { scaleX: 1, opacity: 0.22, transition: { duration: 0 } }
                : phase === 'forward'
                ? {
                    scaleX: [0, 0, 1, 1],
                    opacity: [0, 0, 0.22, 0.22],
                    transition: {
                      duration: FORWARD_DURATION,
                      times: [0, 4.40 / FORWARD_DURATION, 4.85 / FORWARD_DURATION, 1],
                      ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                    },
                  }
                : phase === 'resetting'
                ? { scaleX: 0, opacity: 0, transition: { duration: 0.25 } }
                : { scaleX: 0, opacity: 0 }
            }
          />
        </motion.g>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* PHASE 05, 06, 07: PHYSICAL DYNAMIC INTERSECTION LENS (MOBILE)      */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <g id="mobile-intersection-group" clipPath="url(#mobileCircle1Clip)">
          <g clipPath="url(#mobileCircle2Clip)">
            {/* Trust Blue Base */}
            <rect
              x={0}
              y={0}
              width={520}
              height={640}
              fill="url(#lensMobileBaseGradient)"
            />

            {/* Immediate Emerging Edge Glow ONLY along intersecting lens edges */}
            <motion.circle
              data-testid="mobile-intersection-glow"
              cx={c1Apart}
              cy={cy}
              r={r}
              fill="none"
              stroke="#60A5FA"
              strokeWidth="6"
              filter="url(#mobileIntersectionEdgeGlow)"
              initial={{ cx: c1Apart, opacity: 0 }}
              animate={
                phase === 'reduced'
                  ? { cx: c1Converged, opacity: 0.78, transition: { duration: 0 } }
                  : phase === 'forward'
                  ? {
                      cx: [c1Apart, c1Apart, c1Converged, c1Converged],
                      opacity: [0, 0, 0.92, 0.78, 0.78],
                      transition: {
                        duration: FORWARD_DURATION,
                        cx: {
                          duration: FORWARD_DURATION,
                          times: [0, 5.80 / FORWARD_DURATION, 6.95 / FORWARD_DURATION, 1],
                          ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                        },
                        opacity: {
                          duration: FORWARD_DURATION,
                          times: [
                            0,
                            5.75 / FORWARD_DURATION,
                            5.85 / FORWARD_DURATION,
                            6.95 / FORWARD_DURATION,
                            1,
                          ],
                          ease: ['linear', [0.16, 1, 0.3, 1], 'easeOut', 'linear'],
                        },
                      },
                    }
                  : phase === 'resetting'
                  ? {
                      cx: c1Apart,
                      opacity: 0,
                      transition: {
                        cx: { duration: 0.80, delay: 0.10, ease: [0.16, 1, 0.3, 1] },
                        opacity: { duration: 0.50, ease: 'easeOut' },
                      },
                    }
                  : { cx: c1Apart, opacity: 0 }
              }
            />

            <motion.circle
              cx={c2Apart}
              cy={cy}
              r={r}
              fill="none"
              stroke="#60A5FA"
              strokeWidth="6"
              filter="url(#mobileIntersectionEdgeGlow)"
              initial={{ cx: c2Apart, opacity: 0 }}
              animate={
                phase === 'reduced'
                  ? { cx: c2Converged, opacity: 0.78, transition: { duration: 0 } }
                  : phase === 'forward'
                  ? {
                      cx: [c2Apart, c2Apart, c2Converged, c2Converged],
                      opacity: [0, 0, 0.92, 0.78, 0.78],
                      transition: {
                        duration: FORWARD_DURATION,
                        cx: {
                          duration: FORWARD_DURATION,
                          times: [0, 5.80 / FORWARD_DURATION, 6.95 / FORWARD_DURATION, 1],
                          ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                        },
                        opacity: {
                          duration: FORWARD_DURATION,
                          times: [
                            0,
                            5.75 / FORWARD_DURATION,
                            5.85 / FORWARD_DURATION,
                            6.95 / FORWARD_DURATION,
                            1,
                          ],
                          ease: ['linear', [0.16, 1, 0.3, 1], 'easeOut', 'linear'],
                        },
                      },
                    }
                  : phase === 'resetting'
                  ? {
                      cx: c2Apart,
                      opacity: 0,
                      transition: {
                        cx: { duration: 0.80, delay: 0.10, ease: [0.16, 1, 0.3, 1] },
                        opacity: { duration: 0.50, ease: 'easeOut' },
                      },
                    }
                  : { cx: c2Apart, opacity: 0 }
              }
            />

            {/* Architectural Boundary Arcs: luminous trust-blue accent */}
            <motion.circle
              cx={c1Apart}
              cy={cy}
              r={r}
              fill="none"
              stroke="#93C5FD"
              strokeWidth="1.2"
              strokeOpacity="0.55"
              initial={{ cx: c1Apart }}
              animate={
                phase === 'reduced'
                  ? { cx: c1Converged, transition: { duration: 0 } }
                  : phase === 'forward'
                  ? {
                      cx: [c1Apart, c1Apart, c1Converged, c1Converged],
                      transition: {
                        duration: FORWARD_DURATION,
                        times: [0, 5.80 / FORWARD_DURATION, 6.95 / FORWARD_DURATION, 1],
                        ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                      },
                    }
                  : phase === 'resetting'
                  ? {
                      cx: c1Apart,
                      transition: {
                        duration: 0.80,
                        delay: 0.10,
                        ease: [0.16, 1, 0.3, 1],
                      },
                    }
                  : { cx: c1Apart }
              }
            />

            <motion.circle
              cx={c2Apart}
              cy={cy}
              r={r}
              fill="none"
              stroke="#93C5FD"
              strokeWidth="1.2"
              strokeOpacity="0.55"
              initial={{ cx: c2Apart }}
              animate={
                phase === 'reduced'
                  ? { cx: c2Converged, transition: { duration: 0 } }
                  : phase === 'forward'
                  ? {
                      cx: [c2Apart, c2Apart, c2Converged, c2Converged],
                      transition: {
                        duration: FORWARD_DURATION,
                        times: [0, 5.80 / FORWARD_DURATION, 6.95 / FORWARD_DURATION, 1],
                        ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                      },
                    }
                  : phase === 'resetting'
                  ? {
                      cx: c2Apart,
                      transition: {
                        duration: 0.80,
                        delay: 0.10,
                        ease: [0.16, 1, 0.3, 1],
                      },
                    }
                  : { cx: c2Apart }
              }
            />

            <YouMeOutcomeList
              outcomes={MOBILE_OUTCOMES}
              lensCenter={lensCenter}
              phase={phase}
              forwardDuration={FORWARD_DURATION}
              className={styles.mobileOutcomeText}
              initialY={6}
              resetY={4}
            />
          </g>
        </g>
      </svg>
    </div>
  );
};

export default YouMeIntersectionMobile;


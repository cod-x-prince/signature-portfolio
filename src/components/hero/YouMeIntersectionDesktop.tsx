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

const DESKTOP_OUTCOMES: readonly YouMeOutcomeConfig[] = [
  { id: 'outcome-visibility', y: 310, tStart: 6.80, tEnd: 7.20 },
  { id: 'outcome-trust', y: 390, tStart: 7.25, tEnd: 7.65 },
  { id: 'outcome-sales', y: 470, tStart: 7.70, tEnd: 8.10 },
];

interface YouMeIntersectionDesktopProps {
  phase: AnimationPhase;
}

export const YouMeIntersectionDesktop: React.FC<YouMeIntersectionDesktopProps> = ({
  phase,
}) => {
  // ──────────────────────────────────────────────────────────────────────────
  // MONUMENTAL DESKTOP GEOMETRY (viewBox: 0 0 1360 760)
  // Radius: r = 330. cy = 380.
  // Final converged state: Circle 1 at 485, Circle 2 at 875, overlap = 270px wide.
  // Initial apart state: Circle 1 at 340, Circle 2 at 1020.
  // Visible gap: (1020 - 330) - (340 + 330) = 690 - 670 = 20px gap.
  // Convergence travel: deltaX = 145px (Circle 1: +145, Circle 2: -145).
  // ──────────────────────────────────────────────────────────────────────────
  const r = 330;
  const cy = 380;
  const c1Apart = 340;
  const c2Apart = 1020;
  const c1Converged = 485;
  const c2Converged = 875;
  const lensCenter = 680;
  const deltaX = 145;

  // Strategic list offsets to place content deep in exclusive circle crescents (prevents intersection collisions)
  const listOffset = 60;
  const youListX = c1Apart - listOffset; // 280 (moves with c1 group to 280 + 145 = 425)
  const meListX = c2Apart + listOffset;  // 1080 (moves with c2 group to 1080 - 145 = 935)
  const youHeadingApart = c1Apart - listOffset; // 280
  const meHeadingApart = c2Apart + listOffset;  // 1080
  const youHeadingConverged = c1Converged - listOffset; // 425
  const meHeadingConverged = c2Converged + listOffset;  // 935

  const FORWARD_DURATION = 13.9;

  return (
    <div className={styles.desktopCanvasWrapper}>
      <svg
        viewBox="0 0 1360 760"
        className={styles.desktopSvg}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        shapeRendering="geometricPrecision"
        textRendering="geometricPrecision"
      >
        <defs>
          {/* Subtle architectural radial depth for YOU circle */}
          <radialGradient id="youInnerDepth" cx="45%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#13131A" stopOpacity="0.88" />
            <stop offset="75%" stopColor="#0D0D12" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#09090C" stopOpacity="1" />
          </radialGradient>

          {/* Royal white gradient fill for ME circle */}
          <radialGradient id="meIvoryFill" cx="45%" cy="40%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="65%" stopColor="#FAF9F6" stopOpacity="1" />
            <stop offset="100%" stopColor="#EFECE6" stopOpacity="1" />
          </radialGradient>

          {/* Phase 03: Circular clip mask expanding from ME center for ivory fill */}
          <clipPath id="meIvoryFillClip">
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
          <radialGradient id="lensBaseGradient" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="#0E2A5C" stopOpacity="0.98" />
            <stop offset="65%" stopColor="#0A1F47" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#06132E" stopOpacity="1" />
          </radialGradient>

          <filter id="desktopIntersectionEdgeGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="12" result="blurOuter" />
            <feMerge>
              <feMergeNode in="blurOuter" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Synchronous hardware-accelerated clips for intersection */}
          <clipPath id="desktopCircle1Clip">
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

          <clipPath id="desktopCircle2Clip">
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
        {/* PHASE 01 & 02: CENTRAL × SYMBOL                                    */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <motion.g
          id="multiply-symbol-group"
          initial={{ x: 680, y: 380, scale: 0.7, opacity: 0 }}
          animate={
            phase === 'reduced'
              ? { opacity: 0, display: 'none', transition: { duration: 0 } }
              : phase === 'forward'
              ? {
                  x: 680,
                  y: 380,
                  opacity: [0, 0, 0.85, 0.85, 0, 0],
                  scale: [0.7, 0.7, 1.38, 1.38, 0.35, 0.35],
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
            className={styles.circleHeading}
            fill="rgba(241, 238, 231, 0.65)"
          >
            ×
          </text>
        </motion.g>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* LEFT CIRCLE GROUP: YOU                                             */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <motion.g
          id="circle-you-group"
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
          {/* YOU Circle Interior Radial Depth */}
          <motion.circle
            cx={c1Apart}
            cy={cy}
            r={r}
            fill="url(#youInnerDepth)"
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

          {/* YOU Circle Circumference Outline */}
          <motion.circle
            cx={c1Apart}
            cy={cy}
            r={r}
            stroke="#FAF9F6"
            strokeWidth="1.8"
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

          {/* 4 Strengths List */}
          <g id="you-strengths-list">
            {YOU_STRENGTHS.map((strength, index) => {
              const itemY = 315 + index * 46;
              const itemStart = 4.70 + index * 0.11;
              const timeStart = itemStart / FORWARD_DURATION;
              const timeEnd = (itemStart + 0.30) / FORWARD_DURATION;

              return (
                <motion.text
                  key={strength}
                  x={youListX}
                  y={itemY}
                  textAnchor="middle"
                  className={styles.circleListItemYou}
                  fill="rgba(241, 238, 231, 0.85)"
                  initial={{ opacity: 0, y: 6 }}
                  animate={
                    phase === 'reduced'
                      ? { opacity: 0.85, y: 0, transition: { duration: 0 } }
                      : phase === 'forward'
                      ? {
                          opacity: [0, 0, 0.85, 0.85],
                          y: [6, 6, 0, 0],
                          transition: {
                            duration: FORWARD_DURATION,
                            times: [0, timeStart, timeEnd, 1],
                            ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                          },
                        }
                      : phase === 'resetting'
                      ? {
                          opacity: 0,
                          y: 4,
                          transition: { duration: 0.25, delay: 0.10 },
                        }
                      : { opacity: 0, y: 6 }
                  }
                >
                  {strength}
                </motion.text>
              );
            })}
          </g>
        </motion.g>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* RIGHT CIRCLE GROUP: ME                                             */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <motion.g
          id="circle-me-group"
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
          {/* Warm ivory fill */}
          <circle
            cx={c2Apart}
            cy={cy}
            r={r}
            fill="url(#meIvoryFill)"
            clipPath="url(#meIvoryFillClip)"
          />

          {/* ME Outline */}
          <motion.circle
            cx={c2Apart}
            cy={cy}
            r={r}
            stroke="#151515"
            strokeWidth="1.8"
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
            strokeWidth="1.6"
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

          {/* 4 Contributions List */}
          <g id="me-contributions-list">
            {ME_CONTRIBUTIONS.map((contrib, index) => {
              const itemY = 315 + index * 46;
              const itemStart = 4.85 + index * 0.11;
              const timeStart = itemStart / FORWARD_DURATION;
              const timeEnd = (itemStart + 0.30) / FORWARD_DURATION;

              return (
                <motion.text
                  key={contrib}
                  x={meListX}
                  y={itemY}
                  textAnchor="middle"
                  className={styles.circleListItemMe}
                  fill="rgba(17, 17, 17, 0.88)"
                  initial={{ opacity: 0, y: 6 }}
                  animate={
                    phase === 'reduced'
                      ? { opacity: 0.88, y: 0, transition: { duration: 0 } }
                      : phase === 'forward'
                      ? {
                          opacity: [0, 0, 0.88, 0.88],
                          y: [6, 6, 0, 0],
                          transition: {
                            duration: FORWARD_DURATION,
                            times: [0, timeStart, timeEnd, 1],
                            ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                          },
                        }
                      : phase === 'resetting'
                      ? {
                          opacity: 0,
                          y: 4,
                          transition: { duration: 0.25, delay: 0.10 },
                        }
                      : { opacity: 0, y: 6 }
                  }
                >
                  {contrib}
                </motion.text>
              );
            })}
          </g>
        </motion.g>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* UNIFIED YOU WORDMARK HEADING                                       */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <motion.g
          id="you-wordmark-group"
          initial={{ x: 525, y: 380, scale: 1.38, opacity: 1 }}
          animate={
            phase === 'reduced'
              ? { x: youHeadingConverged, y: 215, scale: 1, opacity: 1, transition: { duration: 0 } }
              : phase === 'forward'
              ? {
                  x: [525, 525, youHeadingApart, youHeadingApart, youHeadingConverged, youHeadingConverged],
                  y: [380, 380, 215, 215, 215, 215],
                  scale: [1.38, 1.38, 1.0, 1.0, 1.0, 1.0],
                  opacity: [1, 1, 1, 1, 1, 1],
                  transition: {
                    duration: FORWARD_DURATION,
                    times: [0, 2.40 / FORWARD_DURATION, 3.30 / FORWARD_DURATION, 5.80 / FORWARD_DURATION, 6.95 / FORWARD_DURATION, 1],
                    ease: ['linear', [0.16, 1, 0.3, 1], 'linear', [0.16, 1, 0.3, 1], 'linear'],
                  },
                }
              : phase === 'resetting'
              ? {
                  x: 525,
                  y: 380,
                  scale: 1.38,
                  opacity: 1,
                  transition: {
                    duration: 0.90,
                    delay: 0.20,
                    ease: [0.16, 1, 0.3, 1],
                  },
                }
              : { x: 525, y: 380, scale: 1.38, opacity: 1 }
          }
          style={{ transformOrigin: '0px 0px' }}
        >
          {/* Y */}
          <motion.text
            x={-44}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            className={styles.circleHeading}
            fill="#FAF9F6"
            initial={{ opacity: 0, y: 10 }}
            animate={
              phase === 'reduced'
                ? { opacity: 1, y: 0, transition: { duration: 0 } }
                : phase === 'forward'
                ? {
                    opacity: [0, 0, 1, 1],
                    y: [10, 10, 0, 0],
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
                : { opacity: 0, y: 10 }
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
            className={styles.circleHeading}
            fill="#FAF9F6"
            initial={{ opacity: 0, y: 10 }}
            animate={
              phase === 'reduced'
                ? { opacity: 1, y: 0, transition: { duration: 0 } }
                : phase === 'forward'
                ? {
                    opacity: [0, 0, 1, 1],
                    y: [10, 10, 0, 0],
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
                : { opacity: 0, y: 10 }
            }
          >
            O
          </motion.text>

          {/* U */}
          <motion.text
            x={44}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            className={styles.circleHeading}
            fill="#FAF9F6"
            initial={{ opacity: 0, y: 10 }}
            animate={
              phase === 'reduced'
                ? { opacity: 1, y: 0, transition: { duration: 0 } }
                : phase === 'forward'
                ? {
                    opacity: [0, 0, 1, 1],
                    y: [10, 10, 0, 0],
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
                : { opacity: 0, y: 10 }
            }
          >
            U
          </motion.text>

          {/* Hairline Divider */}
          <motion.line
            x1={-30}
            y1={28}
            x2={30}
            y2={28}
            stroke="rgba(241, 238, 231, 0.28)"
            strokeWidth="1.2"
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
        {/* UNIFIED ME WORDMARK HEADING                                        */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <motion.g
          id="me-wordmark-group"
          initial={{ x: 835, y: 380, scale: 1.38, opacity: 1 }}
          animate={
            phase === 'reduced'
              ? { x: meHeadingConverged, y: 215, scale: 1, opacity: 1, transition: { duration: 0 } }
              : phase === 'forward'
              ? {
                  x: [835, 835, meHeadingApart, meHeadingApart, meHeadingConverged, meHeadingConverged],
                  y: [380, 380, 215, 215, 215, 215],
                  scale: [1.38, 1.38, 1.0, 1.0, 1.0, 1.0],
                  opacity: [1, 1, 1, 1, 1, 1],
                  transition: {
                    duration: FORWARD_DURATION,
                    times: [0, 2.40 / FORWARD_DURATION, 3.30 / FORWARD_DURATION, 5.80 / FORWARD_DURATION, 6.95 / FORWARD_DURATION, 1],
                    ease: ['linear', [0.16, 1, 0.3, 1], 'linear', [0.16, 1, 0.3, 1], 'linear'],
                  },
                }
              : phase === 'resetting'
              ? {
                  x: 835,
                  y: 380,
                  scale: 1.38,
                  opacity: 1,
                  transition: {
                    duration: 0.90,
                    delay: 0.20,
                    ease: [0.16, 1, 0.3, 1],
                  },
                }
              : { x: 835, y: 380, scale: 1.38, opacity: 1 }
          }
          style={{ transformOrigin: '0px 0px' }}
        >
          {/* M */}
          <motion.text
            x={-26}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            className={styles.circleHeading}
            initial={{ opacity: 0, y: 10, fill: '#FAF9F6' }}
            animate={
              phase === 'reduced'
                ? { opacity: 1, y: 0, fill: '#09090C', transition: { duration: 0 } }
                : phase === 'forward'
                ? {
                    opacity: [0, 0, 1, 1],
                    y: [10, 10, 0, 0],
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
                : { opacity: 0, y: 10, fill: '#FAF9F6' }
            }
          >
            M
          </motion.text>

          {/* E */}
          <motion.text
            x={26}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            className={styles.circleHeading}
            initial={{ opacity: 0, y: 10, fill: '#FAF9F6' }}
            animate={
              phase === 'reduced'
                ? { opacity: 1, y: 0, fill: '#09090C', transition: { duration: 0 } }
                : phase === 'forward'
                ? {
                    opacity: [0, 0, 1, 1],
                    y: [10, 10, 0, 0],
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
                : { opacity: 0, y: 10, fill: '#FAF9F6' }
            }
          >
            E
          </motion.text>

          {/* Hairline Divider */}
          <motion.line
            x1={-26}
            y1={28}
            x2={26}
            y2={28}
            stroke="rgba(17, 17, 17, 0.22)"
            strokeWidth="1.2"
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
        {/* PHYSICAL DYNAMIC INTERSECTION LENS                                 */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <g id="intersection-group" clipPath="url(#desktopCircle1Clip)">
          <g clipPath="url(#desktopCircle2Clip)">
            {/* Matte Near-Black Charcoal Base -> Trust Blue Lens */}
            <rect
              x={0}
              y={0}
              width={1360}
              height={760}
              fill="url(#lensBaseGradient)"
            />

            {/* Immediate Emerging Edge Glow ONLY along intersecting lens edges */}
            <motion.circle
              data-testid="desktop-intersection-glow"
              cx={c1Apart}
              cy={cy}
              r={r}
              fill="none"
              stroke="#60A5FA"
              strokeWidth="8"
              filter="url(#desktopIntersectionEdgeGlow)"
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
              strokeWidth="8"
              filter="url(#desktopIntersectionEdgeGlow)"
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
              strokeWidth="1.4"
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
              strokeWidth="1.4"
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

            {/* ── 3 Sequential Shared Outcomes (Interactive with hover & focus) ── */}
            <YouMeOutcomeList
              outcomes={DESKTOP_OUTCOMES}
              lensCenter={lensCenter}
              phase={phase}
              forwardDuration={FORWARD_DURATION}
              className={styles.outcomeText}
              initialY={8}
              resetY={6}
            />
          </g>
        </g>
      </svg>
    </div>
  );
};

export default YouMeIntersectionDesktop;


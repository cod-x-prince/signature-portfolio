"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { INTERSECTION_OUTCOMES, type AnimationPhase } from './types';

export interface YouMeOutcomeConfig {
  id: string;
  y: number;
  tStart: number;
  tEnd: number;
}

interface YouMeOutcomeListProps {
  outcomes: readonly YouMeOutcomeConfig[];
  lensCenter: number;
  phase: AnimationPhase;
  forwardDuration: number;
  className: string;
  initialY: number;
  resetY: number;
}

/**
 * Renders the three staggered outcome labels (`VISIBILITY`, `TRUST`, `SALES`)
 * inside the center Venn lens for both Desktop and Mobile Hero SVGs.
 */
export const YouMeOutcomeList: React.FC<YouMeOutcomeListProps> = ({
  outcomes,
  lensCenter,
  phase,
  forwardDuration,
  className,
  initialY,
  resetY,
}) => (
  <>
    {outcomes.map(({ id, y, tStart, tEnd }, idx) => (
      <motion.g
        key={id}
        id={id}
        initial={{ opacity: 0, y: initialY, scale: 0.94 }}
        animate={
          phase === 'reduced'
            ? { opacity: 1, y: 0, scale: 1, transition: { duration: 0 } }
            : phase === 'forward'
            ? {
                opacity: [0, 0, 1, 1],
                y: [initialY, initialY, 0, 0],
                scale: [0.94, 0.94, 1, 1],
                transition: {
                  duration: forwardDuration,
                  times: [0, tStart / forwardDuration, tEnd / forwardDuration, 1],
                  ease: ['linear', [0.16, 1, 0.3, 1], 'linear'],
                },
              }
            : phase === 'resetting'
            ? { opacity: 0, y: resetY, transition: { duration: 0.30 } }
            : { opacity: 0, y: initialY, scale: 0.94 }
        }
        style={{ transformOrigin: `${lensCenter}px ${y}px` }}
      >
        <text
          x={lensCenter}
          y={y}
          textAnchor="middle"
          className={className}
          tabIndex={0}
          role="button"
          aria-label={INTERSECTION_OUTCOMES[idx]}
        >
          {INTERSECTION_OUTCOMES[idx]}
        </text>
      </motion.g>
    ))}
  </>
);

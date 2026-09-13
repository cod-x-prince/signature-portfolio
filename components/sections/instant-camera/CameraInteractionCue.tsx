"use client";

import React from 'react';

export interface CameraInteractionCueProps {
  isHovered: boolean;
  hasUserClicked: boolean;
  onCueClick?: () => void;
  shouldReduceMotion?: boolean;
}

/**
 * CameraInteractionCue — True hand-drawn stroke arrow pointing toward the Polaroid shutter button.
 *
 * Visual Relationship:
 *           click
 *             \
 *              )
 *               )
 *                ──›    ● [SHUTTER]
 *
 * - Anchored directly to .cameraStage in a 1024x682 local SVG coordinate space.
 * - Occupies the empty space immediately to the LEFT of the camera body.
 * - Located slightly above the shutter (Y ~ 222 vs shutter Y = 322).
 * - Hand-drawn organic stroke arrow (~72px desktop length, 155 SVG units) with subtle natural wrist
 *   inflection, terminating ~17px (36 units) before the physical red shutter button (X: 197 vs button X: 233).
 * - Authentic asymmetrical two-stroke pen arrowhead (upper barb 16u soft curve, lower barb 11u swift flick).
 * - Delicate ~1.1px desktop stroke weight (strokeWidth 2.4 on shaft, 2.2 upper, 1.8 lower in viewBox).
 * - Small 24px handwritten 'click' label in Playfair Display Italic with subtle -5° pen tilt.
 * - Resting: subtle, secondary (opacity ~0.60).
 * - Hover: increases visibility (opacity ~0.90).
 * - Click: gently fades/retracts once a photo is taken.
 */
export const CameraInteractionCue: React.FC<CameraInteractionCueProps> = ({
  isHovered,
  hasUserClicked,
  onCueClick,
  shouldReduceMotion = false,
}) => {
  return (
    <div
      className="absolute inset-0 w-full h-full pointer-events-none select-none z-30"
      style={{
        opacity: hasUserClicked ? 0 : isHovered ? 0.90 : 0.60,
        transform: hasUserClicked
          ? shouldReduceMotion
            ? 'none'
            : 'translate(-3px, 1px) scale(0.96)'
          : 'translate(0, 0) scale(1)',
        transition: hasUserClicked
          ? 'opacity 450ms cubic-bezier(0.16, 1, 0.3, 1), transform 450ms cubic-bezier(0.16, 1, 0.3, 1)'
          : 'opacity 240ms ease, transform 240ms ease',
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1024 682"
        className="w-full h-full overflow-visible pointer-events-none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Clickable text label group with hit area */}
        <g
          className="pointer-events-auto cursor-pointer"
          onClick={onCueClick}
          role="button"
          tabIndex={-1}
          aria-label="Click shutter to print photo"
        >
          {/* Hit area for easy interaction */}
          <rect
            x="5"
            y="192"
            width="85"
            height="46"
            fill="transparent"
            className="cursor-pointer"
          />

          {/* Small casual scribbled 'click' text in Playfair Display Italic (24px) */}
          <text
            x="46"
            y="222"
            textAnchor="middle"
            className="font-serif italic"
            style={{
              fontFamily: 'var(--font-serif), Playfair Display, Georgia, serif',
              fontStyle: 'italic',
              fontWeight: 400,
              fontSize: '24px',
              fill: '#1A1A1A',
              letterSpacing: '0.03em',
              transform: 'rotate(-5deg)',
              transformOrigin: '46px 222px',
            }}
          >
            click
          </text>
        </g>

        {/* ── Hand-drawn Stroke Arrow: Authentic pen gesture with asymmetrical arrowhead ── */}
        <g stroke="#1A1A1A" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {/* Organic curved shaft: \ ) ) ── (wrist motion with natural inflection) */}
          <path
            d="M 55,236 C 60,249 63,264 69,277 C 75,289 83,299 96,307 C 112,315 132,319 156,320 C 172,320.5 186,319.5 197,317.5"
            strokeWidth="2.4"
          />

          {/* Asymmetric upper barb: quick pen stroke slanting down to tip (16u, soft curve) */}
          <path
            d="M 183,308.5 C 187.5,311.5 192,314.5 197,317.5"
            strokeWidth="2.2"
          />

          {/* Asymmetric lower barb: shorter, lighter under-flick (11u, swift lift-off) */}
          <path
            d="M 188,325 C 191,322.5 194,320 197,317.5"
            strokeWidth="1.8"
          />
        </g>
      </svg>
    </div>
  );
};

export default CameraInteractionCue;

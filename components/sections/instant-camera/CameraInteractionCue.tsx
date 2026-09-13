"use client";

import React from 'react';

export interface CameraInteractionCueProps {
  isHovered: boolean;
  hasUserClicked: boolean;
  onCueClick?: () => void;
  shouldReduceMotion?: boolean;
}

/**
 * CameraInteractionCue — Subtle, suggestive hand-drawn hint pointing toward the Polaroid shutter button.
 *
 * Visual Relationship:
 *           click
 *             )
 *              ──→    ● [SHUTTER]
 *
 * - Anchored directly to .cameraStage in a 1024x682 local SVG coordinate space.
 * - Occupies the empty space immediately to the LEFT of the camera body.
 * - Located slightly above the shutter (Y ~ 222 vs shutter Y = 322).
 * - Shortened organic arrow (~38% reduction) points toward the shutter, terminating ~18px (39 units)
 *   before the physical red shutter button (X: 194 vs button X: 233) without touching it.
 * - Tiny, light directional arrowhead ("look here", not "follow this path").
 * - Thin ~1px visual stroke weight (strokeWidth 1.8 in viewBox).
 * - Small 24px handwritten 'click' label in Playfair Display Italic with subtle -5° tilt.
 * - Resting: subtle, secondary (opacity ~0.58).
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
        opacity: hasUserClicked ? 0 : isHovered ? 0.90 : 0.58,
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

        {/* ── Hand-drawn Subtle Arrow: Curves gently and points toward shutter without reaching it ── */}
        <g stroke="#1A1A1A" strokeLinecap="round" strokeLinejoin="round">
          {/* Shortened curved arrow shaft (~1px visual weight on desktop) */}
          <path
            d="M 56,236 C 66,260 82,295 116,310 C 140,318 166,319 194,319"
            strokeWidth="1.8"
            strokeDasharray="none"
            fill="none"
          />

          {/* Tiny upper barb of arrowhead */}
          <path
            d="M 184,313.5 C 187,315.5 190.5,317.5 194,319"
            strokeWidth="1.6"
            fill="none"
          />

          {/* Tiny lower barb of arrowhead */}
          <path
            d="M 183.5,324.5 C 187,322.5 190.5,320.5 194,319"
            strokeWidth="1.6"
            fill="none"
          />
        </g>
      </svg>
    </div>
  );
};

export default CameraInteractionCue;

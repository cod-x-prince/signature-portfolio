"use client";

import React from 'react';

export interface CameraInteractionCueProps {
  isHovered: boolean;
  hasUserClicked: boolean;
  onCueClick?: () => void;
  shouldReduceMotion?: boolean;
}

/**
 * CameraInteractionCue — Hand-drawn organic interaction cue for the Polaroid shutter button.
 *
 * Visual Relationship:
 *           click
 *             \
 *              \
 *               ╰────→ ● [SHUTTER]
 *
 * - Anchored directly to .cameraStage in a 1024x682 local SVG coordinate space.
 * - Occupies the empty space immediately to the LEFT of the camera body (X < 181).
 * - Located slightly above the shutter (Y ~ 222 vs shutter Y = 322).
 * - Curved hand-drawn organic arrow sweeps down and curves horizontally into (X: 226, Y: 322),
 *   pointing directly into the physical red shutter button (X: 233, Y: 322).
 * - Resting: subtle but visible (opacity ~0.64).
 * - Hover: increases visibility (opacity ~0.95).
 * - Click: gently fades/retracts once the user has taken a photo.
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
        opacity: hasUserClicked ? 0 : isHovered ? 0.95 : 0.64,
        transform: hasUserClicked
          ? shouldReduceMotion
            ? 'none'
            : 'translate(-4px, 2px) scale(0.96)'
          : 'translate(0, 0) scale(1)',
        transition: hasUserClicked
          ? 'opacity 500ms cubic-bezier(0.16, 1, 0.3, 1), transform 500ms cubic-bezier(0.16, 1, 0.3, 1)'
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
            x="-10"
            y="185"
            width="110"
            height="58"
            fill="transparent"
            className="cursor-pointer"
          />

          {/* Casual scribbled 'click' text in Playfair Display Italic */}
          <text
            x="40"
            y="222"
            textAnchor="middle"
            className="font-serif italic"
            style={{
              fontFamily: 'var(--font-serif), Playfair Display, Georgia, serif',
              fontStyle: 'italic',
              fontWeight: 400,
              fontSize: '38px',
              fill: '#1A1A1A',
              letterSpacing: '0.03em',
              transform: 'rotate(-6deg)',
              transformOrigin: '40px 222px',
            }}
          >
            click
          </text>
        </g>

        {/* ── Hand-drawn Organic Arrow: Curves from under text down & right into shutter button ── */}
        <g stroke="#1A1A1A" strokeLinecap="round" strokeLinejoin="round">
          {/* Main curved arrow shaft with natural organic waver */}
          <path
            d="M 54,238 C 66,268 86,304 126,319 C 152,323 186,322 225,322"
            strokeWidth="2.4"
            strokeDasharray="none"
            fill="none"
          />

          {/* Upper barb of arrowhead */}
          <path
            d="M 212,314 C 216,317 220,319.5 225,322"
            strokeWidth="2.2"
            fill="none"
          />

          {/* Lower barb of arrowhead */}
          <path
            d="M 211,330 C 216,327 220,324.5 225,322"
            strokeWidth="2.2"
            fill="none"
          />
        </g>
      </svg>
    </div>
  );
};

export default CameraInteractionCue;

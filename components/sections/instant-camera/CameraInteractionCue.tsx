"use client";

import React from 'react';

export interface CameraInteractionCueProps {
  isHovered: boolean;
  hasUserClicked?: boolean;
  isCueHidden?: boolean;
  onCueClick?: () => void;
  shouldReduceMotion?: boolean;
}

/**
 * CameraInteractionCue — Real ink brush-stroke arrow pointing toward the Polaroid shutter button.
 *
 * Visual Relationship:
 *           click
 *
 *              \
 *               \__
 *                  \____
 *                       \__
 *                           >    ● [SHUTTER]
 *
 * - Anchored directly to .cameraStage in a 1024x682 local SVG coordinate space.
 * - Occupies the empty space immediately to the LEFT of the camera body.
 * - Located slightly above the shutter (Y ~ 222 vs shutter Y = 322).
 * - Real transparent raster brush-stroke asset (/assets/brush-cue-arrow.png, 428x299 alpha PNG):
 *   authentic ink deposit, dry-brush bristle breakup, tapered entry, full belly, and broad integrated arrowhead.
 * - Rendered width ~68px on desktop (145 units), terminating ~14px (30 units) before the physical red button.
 * - Small 24px handwritten 'click' label in Playfair Display Italic with subtle -5° pen tilt.
 * - Resting: subtle, secondary (opacity ~0.65).
 * - Hover: increases visibility (opacity ~0.95).
 * - Click: gently fades/retracts during photo print, returning once photo finishes printing.
 */
export const CameraInteractionCue: React.FC<CameraInteractionCueProps> = ({
  isHovered,
  hasUserClicked,
  isCueHidden,
  onCueClick,
  shouldReduceMotion = false,
}) => {
  const isHidden = isCueHidden ?? hasUserClicked ?? false;

  return (
    <div
      className="absolute inset-0 w-full h-full pointer-events-none select-none z-30"
      style={{
        opacity: isHidden ? 0 : isHovered ? 0.95 : 0.65,
        transform: isHidden
          ? shouldReduceMotion
            ? 'none'
            : 'translate(-3px, 1px) scale(0.96)'
          : 'translate(0, 0) scale(1)',
        transition: isHidden
          ? 'opacity 450ms cubic-bezier(0.16, 1, 0.3, 1), transform 450ms cubic-bezier(0.16, 1, 0.3, 1)'
          : 'opacity 350ms cubic-bezier(0.16, 1, 0.3, 1), transform 350ms cubic-bezier(0.16, 1, 0.3, 1)',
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
          className={`cursor-pointer ${isHidden ? 'pointer-events-none' : 'pointer-events-auto'}`}
          onClick={isHidden ? undefined : onCueClick}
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

        {/* ── Real Brush-Stroke Arrow (Transparent Raster Asset) ── */}
        <image
          href="/assets/brush-cue-arrow.png"
          x="40"
          y="230"
          width="145"
          height="101"
          preserveAspectRatio="none"
          className="pointer-events-none"
        />
      </svg>
    </div>
  );
};

export default CameraInteractionCue;

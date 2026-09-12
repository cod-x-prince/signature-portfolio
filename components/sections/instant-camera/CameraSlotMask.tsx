import React from 'react';

/**
 * CameraSlotMask.tsx
 *
 * Provides SVG <mask id="..."> and SVG <clipPath id="..."> definitions that
 * keep ONLY the upper camera body + slot opening/lip on the front camera layer,
 * while completely removing/masking out the lower black camera section below the slot.
 *
 * Front Camera Copy:
 *   - [0 <= y <= slotTop]: Upper camera body & top slot lip (100% VISIBLE)
 *   - [slotTop <= y <= slotBottom, x < slotLeft or x > slotRight]: Left & right shoulders (100% VISIBLE)
 *   - [slotTop <= y <= slotBottom, slotLeft <= x <= slotRight]: Slot opening (TRANSPARENT)
 *   - [y > slotBottom]: Entire lower camera body (100% TRANSPARENT / CLIPPED OUT)
 *
 * Back Camera Copy:
 *   - Unmodified, intact original camera asset (z-index: 5)
 *
 * Printed Photos:
 *   - Sandwiched in between (z-index: 15), emerging from the slot opening in front
 *     of the back camera's lower black body and under the front camera's upper body.
 */

interface CameraSlotMaskProps {
  maskId?: string;
  clipId?: string;
  /** Top edge of the slot opening (0–1 fraction of camera height). Default: 0.790 */
  slotTop?: number;
  /** Bottom edge of the slot opening / cutoff line below which front camera is transparent. Default: 0.815 */
  slotBottom?: number;
  /** Left edge of the slot opening (0–1 fraction of camera width). Default: 0.195 */
  slotLeft?: number;
  /** Right edge of the slot opening (0–1 fraction of camera width). Default: 0.805 */
  slotRight?: number;
}

export const CameraSlotMask: React.FC<CameraSlotMaskProps> = ({
  maskId = 'camera-slot-mask',
  clipId = 'camera-slot-clip',
  slotTop = 0.790,
  slotBottom = 0.815,
  slotLeft = 0.195,
  slotRight = 0.805,
}) => {
  return (
    <svg
      aria-hidden="true"
      style={{
        position: 'absolute',
        width: 0,
        height: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <defs>
        {/*
          1. SVG ClipPath (objectBoundingBox coordinates 0..1):
          The visible area on the front camera copy is the union of:
            - Upper camera body (y: 0 -> slotTop)
            - Left shoulder at slot height (x: 0 -> slotLeft, y: slotTop -> slotBottom)
            - Right shoulder at slot height (x: slotRight -> 1, y: slotTop -> slotBottom)
          Everything else (the slot opening hole and the lower black body) is clipped out.
        */}
        <clipPath id={clipId} clipPathUnits="objectBoundingBox">
          {/* Upper camera body */}
          <rect x="0" y="0" width="1" height={slotTop} />
          {/* Left flank around slot opening */}
          <rect x="0" y={slotTop} width={slotLeft} height={slotBottom - slotTop} />
          {/* Right flank around slot opening */}
          <rect x={slotRight} y={slotTop} width={1 - slotRight} height={slotBottom - slotTop} />
        </clipPath>

        {/*
          2. SVG Luminance Mask fallback (white = visible, black = transparent):
        */}
        <mask
          id={maskId}
          maskUnits="objectBoundingBox"
          maskContentUnits="objectBoundingBox"
          x="0"
          y="0"
          width="1"
          height="1"
        >
          {/* Default canvas is black (transparent) */}
          <rect x="0" y="0" width="1" height="1" fill="black" />
          {/* Upper camera body -> white (visible) */}
          <rect x="0" y="0" width="1" height={slotTop} fill="white" />
          {/* Left shoulder -> white (visible) */}
          <rect x="0" y={slotTop} width={slotLeft} height={slotBottom - slotTop} fill="white" />
          {/* Right shoulder -> white (visible) */}
          <rect x={slotRight} y={slotTop} width={1 - slotRight} height={slotBottom - slotTop} fill="white" />
          {/*
            Notice: No white rect for the slot opening or for y > slotBottom,
            so both remain 100% black/transparent on the front camera copy.
          */}
        </mask>
      </defs>
    </svg>
  );
};

export default CameraSlotMask;

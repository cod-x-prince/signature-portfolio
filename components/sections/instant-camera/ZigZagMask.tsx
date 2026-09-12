import React from 'react';

interface ZigZagMaskProps {
  id?: string;
  teethCount?: number;
  toothHeightPercent?: number;
}

/**
 * ZigZagMask generates an inline SVG with a <clipPath> definition that creates
 * fine, realistic photographic paper perforations (/\/\/\/\/\) on BOTH the TOP
 * and BOTTOM edges, with straight left and right edges.
 *
 * Uses percentage coordinates [0, 1] so it scales perfectly to any container size.
 */
export const ZigZagMask: React.FC<ZigZagMaskProps> = ({
  id = 'instant-photo-zigzag-mask',
  teethCount = 36,
  toothHeightPercent = 0.8, // Subtle 0.8% micro-perforation height
}) => {
  const h = toothHeightPercent / 100;
  const step = 1 / teethCount;

  // 1. Top Edge: left to right (y oscillates between 0 and h)
  const topPoints: string[] = [];
  for (let i = 0; i <= teethCount; i++) {
    const x = (i * step).toFixed(4);
    const y = (i % 2 === 0 ? 0 : h).toFixed(4);
    topPoints.push(`${x} ${y}`);
  }

  // 2. Right Edge: straight down to (1, 1 - h)
  const rightPoints = [`1.0000 ${(1 - h).toFixed(4)}`];

  // 3. Bottom Edge: right to left (y oscillates between 1 and 1 - h)
  const bottomPoints: string[] = [];
  for (let i = teethCount; i >= 0; i--) {
    const x = (i * step).toFixed(4);
    const y = (i % 2 === 0 ? 1 : 1 - h).toFixed(4);
    bottomPoints.push(`${x} ${y}`);
  }

  // 4. Left Edge: straight up to (0, h)
  const leftPoints = [`0.0000 ${h.toFixed(4)}`];

  const polygonPath = [...topPoints, ...rightPoints, ...bottomPoints, ...leftPoints].join(', ');

  return (
    <svg
      aria-hidden="true"
      style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}
    >
      <defs>
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <polygon points={polygonPath} />
        </clipPath>
      </defs>
    </svg>
  );
};

export default ZigZagMask;

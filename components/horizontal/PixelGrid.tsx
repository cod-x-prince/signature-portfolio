'use client';

import type { CSSProperties } from 'react';
import type { HorizontalSectionTone } from '@/content/horizontalNarrative';

export interface PixelGridProps {
  revealed: boolean;
  tone: HorizontalSectionTone;
  columns?: number;
  rows?: number;
}

/**
 * A grid of solid blocks matching the panel's own background color. At rest
 * it reads as a flat, solid panel. When `revealed` flips, each block
 * dissolves with a staggered delay driven by its own index — sweeping
 * left-to-right on reveal (--pg-i, ascending) and right-to-left on
 * reassembly (--pg-r-i, the mirrored index), so entering and exiting a
 * section read as opposite motions.
 */
export function PixelGrid({ revealed, tone, columns = 10, rows = 6 }: PixelGridProps) {
  const total = columns * rows;
  const blocks = Array.from({ length: total }, (_, blockIndex) => blockIndex);

  return (
    <div
      className={`pixel-grid pixel-grid--${tone} ${revealed ? 'pixel-grid--revealed' : ''}`}
      style={{ '--pg-cols': columns, '--pg-rows': rows } as CSSProperties}
      aria-hidden="true"
    >
      {blocks.map((blockIndex) => (
        <span
          key={blockIndex}
          className="pixel-grid__block"
          style={{ '--pg-i': blockIndex, '--pg-r-i': total - blockIndex } as CSSProperties}
        />
      ))}
    </div>
  );
}

export default PixelGrid;

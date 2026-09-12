'use client';

import type { ReactNode, RefObject } from 'react';

export interface HorizontalTrackProps {
  viewportRef: RefObject<HTMLDivElement>;
  trackRef: RefObject<HTMLDivElement>;
  activeIndex: number;
  panelCount: number;
  progress: number;
  onPrev: () => void;
  onNext: () => void;
  children: ReactNode;
}

export function HorizontalTrack({
  viewportRef,
  trackRef,
  activeIndex,
  panelCount,
  progress,
  onPrev,
  onNext,
  children,
}: HorizontalTrackProps) {
  return (
    <div className="hz-experience">
      <div className="hz-rail" aria-hidden="true">
        <div className="hz-rail__fill" style={{ transform: `scaleX(${progress})` }} />
      </div>

      <div
        className="hz-viewport"
        ref={viewportRef}
        tabIndex={0}
        role="region"
        aria-label="Portfolio sections — scroll or use arrow keys to move between them"
      >
        <div className="hz-track" ref={trackRef}>
          {children}
        </div>
      </div>

      <div className="hz-hud">
        <button
          type="button"
          className="hz-hud__arrow"
          onClick={onPrev}
          aria-label="Previous section"
          disabled={activeIndex === 0}
        >
          ←
        </button>
        <span className="hz-hud__index">
          {String(activeIndex + 1).padStart(2, '0')} / {String(panelCount).padStart(2, '0')}
        </span>
        <button
          type="button"
          className="hz-hud__arrow"
          onClick={onNext}
          aria-label="Next section"
          disabled={activeIndex === panelCount - 1}
        >
          →
        </button>
      </div>
    </div>
  );
}

export default HorizontalTrack;

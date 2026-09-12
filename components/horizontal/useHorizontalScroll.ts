'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

export interface UseHorizontalScrollOptions {
  panelCount: number;
  /**
   * How much of a panel's width, centered on the panel, counts as "revealed".
   * 0.65 means the pixel grid starts dissolving slightly before the panel is
   * fully snapped into place, and starts reassembling slightly before it
   * fully leaves — keeps the effect feeling responsive instead of delayed.
   */
  revealBand?: number;
}

export interface UseHorizontalScrollResult {
  viewportRef: RefObject<HTMLDivElement>;
  trackRef: RefObject<HTMLDivElement>;
  activeIndex: number;
  isRevealed: (index: number) => boolean;
  progress: number;
  goTo: (index: number) => void;
  goNext: () => void;
  goPrev: () => void;
}

export function useHorizontalScroll({
  panelCount,
  revealBand = 0.65,
}: UseHorizontalScrollOptions): UseHorizontalScrollResult {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const continuousIndexRef = useRef(0);
  const frameRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [continuousIndex, setContinuousIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const goTo = useCallback(
    (index: number) => {
      const viewport = viewportRef.current;
      if (!viewport) return;

      const clamped = Math.max(0, Math.min(panelCount - 1, index));
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      viewport.scrollTo({
        left: viewport.clientWidth * clamped,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    [panelCount],
  );

  const goNext = useCallback(() => goTo(Math.round(continuousIndexRef.current) + 1), [goTo]);
  const goPrev = useCallback(() => goTo(Math.round(continuousIndexRef.current) - 1), [goTo]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;

    const measure = () => {
      const panelWidth = viewport.clientWidth || 1;
      const maxScroll = viewport.scrollWidth - viewport.clientWidth;
      const current = viewport.scrollLeft / panelWidth;

      continuousIndexRef.current = current;
      setContinuousIndex(current);
      setActiveIndex(Math.round(current));
      setProgress(maxScroll > 0 ? viewport.scrollLeft / maxScroll : 0);
    };

    const onScroll = () => {
      if (frameRef.current) return;
      frameRef.current = window.requestAnimationFrame(() => {
        frameRef.current = 0;
        measure();
      });
    };

    // Remap vertical wheel/trackpad intent to horizontal motion. If the
    // gesture is already predominantly horizontal (trackpad swipe), let the
    // browser's native scroll-snap handle it untouched.
    const onWheel = (event: WheelEvent) => {
      const verticalIntent = Math.abs(event.deltaY) > Math.abs(event.deltaX);
      if (!verticalIntent) return;

      event.preventDefault();
      const linePx = 16;
      const delta = event.deltaMode === 1 ? event.deltaY * linePx : event.deltaY;
      viewport.scrollLeft += delta;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(input|textarea|select)$/i.test(target.tagName)) return;

      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault();
        goTo(Math.round(continuousIndexRef.current) + 1);
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault();
        goTo(Math.round(continuousIndexRef.current) - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        goTo(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        goTo(panelCount - 1);
      }
    };

    measure();
    viewport.addEventListener('scroll', onScroll, { passive: true });
    viewport.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', measure);

    return () => {
      viewport.removeEventListener('scroll', onScroll);
      viewport.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', measure);
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    };
  }, [goTo, panelCount]);

  const isRevealed = useCallback(
    (index: number) => Math.abs(index - continuousIndex) < revealBand,
    [continuousIndex, revealBand],
  );

  return { viewportRef, trackRef, activeIndex, isRevealed, progress, goTo, goNext, goPrev };
}

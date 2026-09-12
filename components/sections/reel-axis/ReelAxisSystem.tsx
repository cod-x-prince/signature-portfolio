"use client";

import React, { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { WorkItem } from '@/content/work';
import { ReelAxisEngine, type AxisElements } from './ReelAxisEngine';
import { useReelPlaybackController } from './useReelPlaybackController';
import { ReelAxisLine } from './ReelAxisLine';
import { ReelAxisVideo } from './ReelAxisVideo';
import { WorkEditorialDivider } from '../WorkEditorialDivider';

// ─── Layout Constants ────────────────────────────────────────────────────────

const TOP_SAFE_MARGIN = 32;
const BOTTOM_SAFE_MARGIN = 32;
const MIN_SPACING = 52;
const MAX_SPACING = 92;

// ─── Density Modes ───────────────────────────────────────────────────────────

type DensityMode = 'sparse' | 'dense' | 'extended';

function getDensityMode(n: number): DensityMode {
  if (n <= 5) return 'sparse';
  if (n <= 9) return 'dense';
  return 'extended';
}

// ─── Dynamic Reel Dimensions ─────────────────────────────────────────────────

function computeReelDimensions(containerHeight: number) {
  const reelHeight = Math.max(440, Math.min(Math.round(containerHeight * 0.82), 680));
  const reelWidth = Math.round(reelHeight * (9 / 16));
  return { reelWidth, reelHeight };
}

// ─── Dynamic Axis Layout Math ────────────────────────────────────────────────

function computeAxisLayout(
  n: number,
  containerHeight: number,
  _density: DensityMode
) {
  if (n === 0) return { positions: [], spacing: 0, totalHeight: 0, startY: 0 };
  if (n === 1) {
    const centerY = containerHeight / 2;
    return { positions: [centerY], spacing: 0, totalHeight: 0, startY: centerY };
  }

  const usableHeight = Math.max(
    containerHeight - TOP_SAFE_MARGIN - BOTTOM_SAFE_MARGIN,
    MIN_SPACING * (n - 1)
  );
  const rawSpacing = usableHeight / Math.max(n - 1, 1);
  const spacing = Math.max(MIN_SPACING, Math.min(rawSpacing, MAX_SPACING));
  const totalHeight = spacing * (n - 1);
  const startY = Math.max(TOP_SAFE_MARGIN, (containerHeight - totalHeight) / 2);

  const positions = Array.from({ length: n }, (_, i) => startY + i * spacing);

  return { positions, spacing, totalHeight, startY };
}

// ─── Props ───────────────────────────────────────────────────────────────────

interface ReelAxisSystemProps {
  items: WorkItem[];
}

// ─── Mobile Accordion Video Player ───────────────────────────────────────────

interface MobileReelVideoProps {
  videoUrl: string;
  posterUrl: string;
  shouldPlay: boolean;
}

const MobileReelVideo: React.FC<MobileReelVideoProps> = ({ videoUrl, posterUrl, shouldPlay }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (shouldPlay) {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    } else {
      video.pause();
    }
  }, [shouldPlay]);

  // Teardown video pipeline on unmount to prevent iOS WebKit decoder exhaustion
  useEffect(() => {
    const video = videoRef.current;
    return () => {
      if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
    };
  }, []);

  return (
    <video
      ref={videoRef}
      src={videoUrl}
      poster={posterUrl}
      playsInline
      loop
      muted
      preload="metadata"
      className="w-full h-full object-cover"
    />
  );
};

// ─── Component ───────────────────────────────────────────────────────────────

export const ReelAxisSystem: React.FC<ReelAxisSystemProps> = ({ items }) => {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<ReelAxisEngine | null>(null);

  const [containerSize, setContainerSize] = useState({ width: 1200, height: 620 });
  const [isDesktop, setIsDesktop] = useState(false);

  const N = items.length;
  const density = getDensityMode(N);

  // ─── Authoritative Media Controller (Strict Hover-Only) ─────────────────────

  const {
    hoverIndex,
    mediaIndex,
    desiredPlayback,
    userGestureUnlocked,
    mediaRequestId,
    onRowPointerEnter,
    onRowPointerLeave,
    onStagePointerEnter,
    onStagePointerLeave,
    onRowKeyDown,
    onRowFocus,
    setWorkActive,
    setActiveProjectManual,
    clearActiveProject,
  } = useReelPlaybackController();

  // ─── Layout & Geometry Computation ─────────────────────────────────────────

  const layout = useMemo(
    () => computeAxisLayout(N, containerSize.height, density),
    [N, containerSize.height, density]
  );

  const reel = useMemo(
    () => computeReelDimensions(containerSize.height),
    [containerSize.height]
  );

  // 1. LEFT FILM STAGE ANCHOR (x ≈ 5vw–6vw on desktop)
  const filmStageLeft = useMemo(() => {
    return Math.max(48, Math.round(containerSize.width * 0.055));
  }, [containerSize.width]);

  const filmStageRight = filmStageLeft + reel.reelWidth;

  // 2. RIGHT RIBBON FIELD ANCHOR
  const ribbonStartX = useMemo(() => {
    return filmStageRight + 52;
  }, [filmStageRight]);

  const ribbonRightMargin = useMemo(() => {
    return Math.max(36, Math.round(containerSize.width * 0.04));
  }, [containerSize.width]);

  const ribbonWidth = useMemo(() => {
    return Math.max(380, containerSize.width - ribbonStartX - ribbonRightMargin);
  }, [containerSize.width, ribbonStartX, ribbonRightMargin]);

  const filmStageCenterY = Math.round(containerSize.height / 2);

  // 3. EDITORIAL DIVIDER VERTICAL POSITION (Exact two-row gaps above first reel row)
  const dividerTop = useMemo(() => {
    if (layout.positions.length === 0) return 24;
    const firstRowY = layout.positions[0];
    const twoRowGaps = layout.spacing * 1.75;
    return Math.max(16, Math.round(firstRowY - twoRowGaps));
  }, [layout.positions, layout.spacing]);

  // Index labels: 01, 02, 03...
  const indexLabels = useMemo(
    () => items.map((_, i) => String(i + 1).padStart(2, '0')),
    [items]
  );

  // ─── Viewport Intersection Observer for Work Visibility ───────────────────

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setWorkActive(entry.isIntersecting);
        const engine = engineRef.current;
        if (engine) {
          if (entry.isIntersecting) {
            engine.start();
          } else {
            engine.stop();
          }
        }
      },
      { threshold: 0.05, rootMargin: '300px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [setWorkActive]);

  // ─── Engine Lifecycle ──────────────────────────────────────────────────────

  // Initialize centralized RAF engine
  useEffect(() => {
    if (shouldReduceMotion || !isDesktop) return;

    const engine = new ReelAxisEngine();
    engine.setTotalAxes(N);
    engineRef.current = engine;
    engine.start();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [N, shouldReduceMotion, isDesktop]);

  // Sync active project state to engine (highlights row & freezes text ONLY when actively hovered)
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    if (hoverIndex !== null && hoverIndex >= 0) {
      engine.activateAxis(hoverIndex);
    } else {
      engine.deactivateAll();
    }
  }, [hoverIndex]);

  // ─── Container Measurement via ResizeObserver ──────────────────────────────

  useEffect(() => {
    const measure = () => {
      if (typeof window === 'undefined') return;
      const el = containerRef.current;
      const desktop = window.innerWidth >= 1024;
      setIsDesktop(desktop);

      const width = el?.clientWidth || (desktop ? window.innerWidth : 1000);
      const computedHeight = desktop
        ? Math.max(540, Math.min(Math.round(window.innerHeight * 0.74), 720))
        : 600;
      setContainerSize({ width, height: computedHeight });
    };

    measure();
    window.addEventListener('resize', measure);

    const el = containerRef.current;
    let observer: ResizeObserver | null = null;
    if (el) {
      observer = new ResizeObserver(() => measure());
      observer.observe(el);
    }

    return () => {
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, []);

  // ─── Engine Registration Callbacks ─────────────────────────────────────────

  const handleRegister = useCallback((index: number, elements: AxisElements) => {
    engineRef.current?.registerAxis(index, elements);
  }, []);

  const handleUnregister = useCallback((index: number) => {
    engineRef.current?.unregisterAxis(index);
  }, []);

  const handleUnitWidth = useCallback((index: number, unitWidth: number) => {
    engineRef.current?.setUnitWidth(index, unitWidth);
  }, []);

  // ─── Reduced Motion Fallback ───────────────────────────────────────────────

  if (shouldReduceMotion) {
    return (
      <div
        role="region"
        aria-label="Selected Work Exhibition"
        className="w-full flex flex-col space-y-6 py-6"
      >
        <div className="w-full mb-4">
          <WorkEditorialDivider />
        </div>

        {items.map((item, i) => {
          const isRowActive = hoverIndex === i;

          return (
            <div
              key={item.id}
              className="w-full border-b border-line-dark pb-4 cursor-pointer"
              onClick={() => {
                if (isRowActive) clearActiveProject();
                else setActiveProjectManual(i);
              }}
            >
              <div className="flex items-baseline justify-between">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs text-off-white/40">{indexLabels[i]}</span>
                  <h4 className="font-display text-xl font-bold text-off-white">{item.title}</h4>
                </div>
                <span className="font-mono text-xs text-off-white/50">{item.genre} · {item.role}</span>
              </div>

              {isRowActive && (
                <div className="mt-4 flex justify-center">
                  <div className="relative w-[240px] aspect-[9/16] rounded-lg overflow-hidden border border-line-dark shadow-2xl">
                    <video
                      src={item.videoUrl}
                      poster={item.posterUrl}
                      playsInline
                      muted
                      loop
                      preload="metadata"
                      ref={(v) => {
                        if (v && desiredPlayback === 'PLAY') {
                          v.play().catch(() => {});
                        } else if (v) {
                          v.pause();
                        }
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // ─── Mobile / Tablet Fallback (<1024px) ─────────────────────────────────────

  if (!isDesktop) {
    return (
      <div
        role="region"
        aria-label="Selected Work Exhibition"
        className="w-full flex flex-col space-y-4 py-6"
      >
        <div className="w-full mb-4">
          <WorkEditorialDivider />
        </div>

        {items.map((item, i) => {
          const isMobileActive = hoverIndex === i;

          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              aria-pressed={isMobileActive}
              aria-label={`View reel 0${i + 1}: ${item.title}`}
              className="w-full border-b border-line-dark/40 pb-3 outline-none cursor-pointer group focus-visible:ring-1 focus-visible:ring-off-white"
              onClick={() => {
                if (isMobileActive) clearActiveProject();
                else setActiveProjectManual(i);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (isMobileActive) clearActiveProject();
                  else setActiveProjectManual(i);
                }
              }}
            >
              <div className="flex items-baseline justify-between">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs text-off-white/40">{indexLabels[i]}</span>
                  <h4 className="font-display text-base font-semibold text-off-white tracking-wide uppercase">{item.title}</h4>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-off-white/40">
                  {isMobileActive ? 'CLOSE ▲' : 'REEL ▼'}
                </span>
              </div>

              <div className="font-sans text-xs text-off-white/45 mt-0.5 pl-7">
                {item.genre} · {item.role}
              </div>

              {isMobileActive && (
                <div className="mt-4 flex justify-center">
                  <div className="relative w-full max-w-[240px] aspect-[9/16] rounded-lg overflow-hidden border border-line-dark shadow-xl">
                    <MobileReelVideo
                      videoUrl={item.videoUrl}
                      posterUrl={item.posterUrl}
                      shouldPlay={desiredPlayback === 'PLAY'}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // ─── Desktop: Left Film Stage + Right Continuous Text Ribbon Field ──────────

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Selected Work Exhibition"
      className="relative w-full overflow-hidden"
      style={{ height: containerSize.height }}
    >
      {/* Screen Reader Live Region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {hoverIndex !== null && items[hoverIndex]
          ? `Now viewing: ${items[hoverIndex].title} — ${items[hoverIndex].genre}`
          : 'Selected Work Archive. Hover a project row to inspect film.'}
      </div>

      {/* 9:16 Left Film Stage (Mounts & Plays ONLY when actively hovered, completely unmounted when idle) */}
      {mediaIndex !== null && items[mediaIndex] && (
        <ReelAxisVideo
          item={items[mediaIndex]}
          isActive={hoverIndex !== null && hoverIndex === mediaIndex}
          mediaRequestId={mediaRequestId}
          desiredPlayback={desiredPlayback}
          userGestureUnlocked={userGestureUnlocked}
          reelWidth={reel.reelWidth}
          reelHeight={reel.reelHeight}
          stageLeft={filmStageLeft}
          stageCenterY={filmStageCenterY}
          onPointerEnter={onStagePointerEnter}
          onPointerLeave={onStagePointerLeave}
        />
      )}

      {/* Editorial Threshold Divider Aligned to the Reel Grid Bounds */}
      <WorkEditorialDivider
        style={{
          position: 'absolute',
          left: `${ribbonStartX}px`,
          width: `${ribbonWidth}px`,
          top: `${dividerTop}px`,
        }}
      />

      {/* Right Ribbon Field: N Moving Project Text Ribbons */}
      {items.map((item, i) => (
        <ReelAxisLine
          key={item.id}
          item={item}
          index={i}
          positionY={layout.positions[i] ?? containerSize.height / 2}
          ribbonStartX={ribbonStartX}
          ribbonWidth={ribbonWidth}
          isActive={hoverIndex === i}
          indexLabel={indexLabels[i]}
          onRegister={handleRegister}
          onUnregister={handleUnregister}
          onUnitWidth={handleUnitWidth}
          onPointerEnter={onRowPointerEnter}
          onPointerLeave={onRowPointerLeave}
          onKeyDown={onRowKeyDown}
          onFocus={onRowFocus}
        />
      ))}
    </div>
  );
};

export default ReelAxisSystem;

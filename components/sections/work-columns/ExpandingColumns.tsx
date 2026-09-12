"use client";

import React, { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { WorkItem } from "@/content/work";
import { useReelPlaybackController } from "../reel-axis/useReelPlaybackController";
import { WorkEditorialDivider } from "../WorkEditorialDivider";
import { ColumnVideo } from "./ColumnVideo";
import { MobileWorkAccordion } from "./MobileWorkAccordion";

// ─── Flex Ratios ──────────────────────────────────────────────────────────────
//
// Target: active ≈ 40%, each inactive ≈ 15%
// Math: active=2 / (2 + 4×0.75) = 2/5 = 40% ✓  inactive=0.75/5 = 15% ✓
//
const ACTIVE_FLEX = 2;
const INACTIVE_FLEX = 0.75;
const RESTING_FLEX = 1; // all equal at 20% each

// Site-wide editorial easing
const COL_TRANSITION = "flex 420ms cubic-bezier(0.76, 0, 0.24, 1)";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ExpandingColumnsProps {
  items: WorkItem[];
}

// ─── Desktop Column ───────────────────────────────────────────────────────────

interface DesktopColumnProps {
  item: WorkItem;
  index: number;
  indexLabel: string;
  isActive: boolean;
  hasAnyActive: boolean;
  isVideoMounted: boolean;
  mediaRequestId: number;
  desiredPlayback: "PLAY" | "PAUSE";
  userGestureUnlocked: boolean;
  shouldReduceMotion: boolean;
  onPointerEnter: (i: number) => void;
  onPointerLeave: (i: number) => void;
  onKeyDown: (i: number, e: React.KeyboardEvent) => void;
  onFocus: (i: number) => void;
}

const DesktopColumn: React.FC<DesktopColumnProps> = ({
  item,
  index,
  indexLabel,
  isActive,
  hasAnyActive,
  isVideoMounted,
  mediaRequestId,
  desiredPlayback,
  userGestureUnlocked,
  shouldReduceMotion,
  onPointerEnter,
  onPointerLeave,
  onKeyDown,
  onFocus,
}) => {
  const flexValue = shouldReduceMotion
    ? RESTING_FLEX
    : isActive
    ? ACTIVE_FLEX
    : hasAnyActive
    ? INACTIVE_FLEX
    : RESTING_FLEX;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-expanded={isActive}
      aria-label={`Project ${indexLabel}: ${item.title}`}
      className="relative h-full flex flex-col overflow-hidden cursor-pointer outline-none border-r border-[rgba(241,238,231,0.10)] last:border-r-0 focus-visible:ring-inset focus-visible:ring-1 focus-visible:ring-[rgba(241,238,231,0.35)]"
      style={{
        flex: flexValue,
        transition: shouldReduceMotion ? "none" : COL_TRANSITION,
        background: isActive ? "#0c0c0c" : "#050505",
        willChange: "flex",
      }}
      onPointerEnter={() => onPointerEnter(index)}
      onPointerLeave={() => onPointerLeave(index)}
      onKeyDown={(e) => onKeyDown(index, e)}
      onFocus={() => onFocus(index)}
    >
      {isActive ? (
        // ── ACTIVE COLUMN ────────────────────────────────────────────────────
        <div className="h-full flex flex-col px-4 pt-5 pb-4 min-w-0">
          {/* TOP: index + title + genre */}
          <div className="shrink-0 mb-3">
            <span className="block font-mono text-[10px] tracking-[0.22em] text-[#FAFAFA]/35 tabular-nums mb-2">
              {indexLabel}
            </span>
            <h3 className="font-display font-semibold text-[#FAFAFA] leading-tight mb-1.5"
              style={{ fontSize: "clamp(18px, 1.8vw, 28px)" }}
            >
              {item.title}
            </h3>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FAFAFA]/42">
              {item.genre}
            </p>
          </div>

          {/* MIDDLE: Portrait video — constrained 9:16, centered */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`video-wrapper-${item.id}`}
              className="flex-1 flex items-center justify-center min-h-0 py-2"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeOut", delay: 0.1 }}
            >
              {/*
               * Portrait container: height drives the size, width derived from 9:16.
               * max-height is relative to the available flex-1 space (read as
               * "at most the column height × some fraction"). We use
               * a concrete clamp so the video doesn't grow beyond a readable size.
               */}
              <div
                className="relative overflow-hidden bg-[#050505]"
                style={{
                  height: "clamp(200px, 46vh, 380px)",
                  aspectRatio: "9 / 16",
                }}
              >
                {isVideoMounted && (
                  <ColumnVideo
                    item={item}
                    mediaRequestId={mediaRequestId}
                    desiredPlayback={desiredPlayback}
                    userGestureUnlocked={userGestureUnlocked}
                  />
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* BOTTOM: description + metadata */}
          <div className="shrink-0 pt-2">
            <p className="font-sans text-[11px] leading-relaxed text-[#FAFAFA]/55 line-clamp-2 mb-2">
              {item.summary}
            </p>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#FAFAFA]/30">
                {item.format}
              </span>
              <span className="text-[#FAFAFA]/20 text-[9px]">·</span>
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#FAFAFA]/30 truncate">
                {item.role}
              </span>
            </div>
          </div>
        </div>
      ) : (
        // ── RESTING COLUMN ───────────────────────────────────────────────────
        //
        // Project number at top, title HORIZONTAL and centered in remaining space.
        // No vertical writing-mode. No rotated text.
        //
        <div className="h-full flex flex-col px-3 pt-5 pb-4 min-w-0 overflow-hidden">
          {/* Project number — top */}
          <span className="block font-mono text-[10px] tracking-[0.2em] text-[#FAFAFA]/30 tabular-nums shrink-0 mb-3">
            {indexLabel}
          </span>

          {/* Title — horizontally readable, vertically centered in remaining space */}
          <div className="flex-1 flex items-center min-h-0 overflow-hidden">
            <h3
              className="font-display font-medium text-[#FAFAFA]/70 leading-snug w-full"
              style={{
                fontSize: "clamp(11px, 0.9vw, 15px)",
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: hasAnyActive ? 4 : 3,
                overflow: "hidden",
              }}
            >
              {item.title}
            </h3>
          </div>

          {/* Genre — small tag at bottom, only when not another column is active */}
          {!hasAnyActive && (
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#FAFAFA]/22 shrink-0 mt-2 truncate">
              {item.genre}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Main ─────────────────────────────────────────────────────────────────────

export const ExpandingColumns: React.FC<ExpandingColumnsProps> = ({ items }) => {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState(false);

  const {
    hoverIndex,
    mediaIndex,
    desiredPlayback,
    userGestureUnlocked,
    mediaRequestId,
    onRowPointerEnter,
    onRowPointerLeave,
    onRowKeyDown,
    onRowFocus,
    setWorkActive,
    setActiveProjectManual,
    clearActiveProject,
  } = useReelPlaybackController();

  // Responsive detection
  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  // Pause everything when Work panel exits viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setWorkActive(entry.isIntersecting),
      { threshold: 0.05, rootMargin: "150px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [setWorkActive]);

  const hasAnyActive = hoverIndex !== null;
  const indexLabels = items.map((_, i) => String(i + 1).padStart(2, "0"));

  const liveText =
    hoverIndex !== null && items[hoverIndex]
      ? `Viewing ${items[hoverIndex].title} — ${items[hoverIndex].genre}`
      : "Selected Work. Hover or focus a project to preview.";

  return (
    <div ref={containerRef} className="w-full flex flex-col">
      {/* Preserved section header */}
      <WorkEditorialDivider className="mb-6 md:mb-8" />

      {/* SR live region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveText}
      </div>

      {isDesktop ? (
        // ── Desktop: Five Expanding Columns ────────────────────────────────
        <div
          role="region"
          aria-label="Selected Work Exhibition"
          className="flex w-full"
          style={{ height: "clamp(480px, 72vh, 680px)" }}
          // Dismiss when pointer exits the entire Work track
          onPointerLeave={() => {
            if (hoverIndex !== null) {
              onRowPointerLeave(hoverIndex);
            }
          }}
        >
          {items.map((item, i) => (
            <DesktopColumn
              key={item.id}
              item={item}
              index={i}
              indexLabel={indexLabels[i]}
              isActive={hoverIndex === i}
              hasAnyActive={hasAnyActive}
              // Video is mounted for active index and remains during exit window
              isVideoMounted={mediaIndex === i}
              mediaRequestId={mediaRequestId}
              desiredPlayback={desiredPlayback}
              userGestureUnlocked={userGestureUnlocked}
              shouldReduceMotion={shouldReduceMotion}
              onPointerEnter={onRowPointerEnter}
              onPointerLeave={onRowPointerLeave}
              onKeyDown={onRowKeyDown}
              onFocus={onRowFocus}
            />
          ))}
        </div>
      ) : (
        // ── Mobile: Vertical Accordion ──────────────────────────────────────
        <MobileWorkAccordion
          items={items}
          activeIndex={hoverIndex}
          desiredPlayback={desiredPlayback}
          onActivate={setActiveProjectManual}
          onDeactivate={clearActiveProject}
        />
      )}
    </div>
  );
};

export default ExpandingColumns;

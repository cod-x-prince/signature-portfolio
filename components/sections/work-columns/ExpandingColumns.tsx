"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { WorkItem } from "@/content/work";
import { useReelPlaybackController } from "../reel-axis/useReelPlaybackController";
import { WorkEditorialDivider } from "../WorkEditorialDivider";
import { ColumnVideo } from "./ColumnVideo";
import { MobileWorkAccordion } from "./MobileWorkAccordion";

// ─── Constants ────────────────────────────────────────────────────────────────

/** Flex weight when active (~44% of 5 total flex units: 3 + 4×0.5 = 5) */
const ACTIVE_FLEX = 3;
/** Flex weight when another column is active */
const INACTIVE_FLEX = 0.5;
/** Flex weight when all columns are equal (resting) */
const RESTING_FLEX = 1;

// Easing matching site-wide editorial motion
const COLUMN_TRANSITION = "flex 420ms cubic-bezier(0.76, 0, 0.24, 1)";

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
  mediaIndex: number | null;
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
  mediaIndex,
  mediaRequestId,
  desiredPlayback,
  userGestureUnlocked,
  shouldReduceMotion,
  onPointerEnter,
  onPointerLeave,
  onKeyDown,
  onFocus,
}) => {
  // Compute flex weight
  const flexValue = shouldReduceMotion
    ? RESTING_FLEX
    : isActive
    ? ACTIVE_FLEX
    : hasAnyActive
    ? INACTIVE_FLEX
    : RESTING_FLEX;

  // Whether this column's video should be in DOM (mounted during exit window too)
  const isVideoMounted = mediaIndex === index;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-expanded={isActive}
      aria-label={`Project ${indexLabel}: ${item.title}`}
      className="relative h-full flex flex-col overflow-hidden cursor-pointer outline-none border-r border-[rgba(241,238,231,0.10)] last:border-r-0 focus-visible:ring-inset focus-visible:ring-1 focus-visible:ring-[rgba(241,238,231,0.4)]"
      style={{
        flex: flexValue,
        transition: shouldReduceMotion ? "none" : COLUMN_TRANSITION,
        background: isActive ? "#0a0a0a" : "#050505",
        willChange: "flex",
      }}
      onPointerEnter={() => onPointerEnter(index)}
      onPointerLeave={() => onPointerLeave(index)}
      onKeyDown={(e) => onKeyDown(index, e)}
      onFocus={() => onFocus(index)}
    >
      {/* Resting / idle content — always visible */}
      <div className="absolute top-0 left-0 right-0 p-4 md:p-5 z-10 pointer-events-none">
        {/* Index */}
        <span className="block font-mono text-[10px] tracking-[0.2em] text-[#FAFAFA]/32 tabular-nums mb-2">
          {indexLabel}
        </span>

        {/* Title — vertical when collapsed, large when expanded */}
        <h3
          className="font-display font-semibold text-[#FAFAFA] leading-tight"
          style={{
            fontSize: isActive ? "clamp(22px, 2.4vw, 36px)" : "clamp(13px, 1.1vw, 18px)",
            transition: shouldReduceMotion ? "none" : "font-size 420ms cubic-bezier(0.76, 0, 0.24, 1)",
            writingMode: isActive ? "horizontal-tb" : "vertical-rl",
            textOrientation: isActive ? "mixed" : "mixed",
            whiteSpace: isActive ? "normal" : "nowrap",
            overflow: "hidden",
            maxHeight: isActive ? "none" : "160px",
          }}
        >
          {item.title}
        </h3>

        {/* Category tag — visible when active */}
        {isActive && (
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FAFAFA]/45 mt-2">
            {item.genre}
          </p>
        )}
      </div>

      {/* Active expanded body */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            key={`col-body-${item.id}`}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut", delay: 0.15 }}
            className="absolute inset-0 flex flex-col pt-[110px] pb-5 px-4 md:px-5"
          >
            {/* Video — 9:16 aspect, fills middle area */}
            <div className="flex-1 relative overflow-hidden bg-[#050505] border border-[rgba(241,238,231,0.08)] min-h-0">
              {isVideoMounted && (
                <ColumnVideo
                  item={item}
                  mediaRequestId={mediaRequestId}
                  desiredPlayback={desiredPlayback}
                  userGestureUnlocked={userGestureUnlocked}
                />
              )}
            </div>

            {/* Lower metadata */}
            <div className="pt-4 shrink-0">
              <p className="font-sans text-[12px] text-[#FAFAFA]/60 leading-relaxed mb-3 line-clamp-3">
                {item.summary}
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#FAFAFA]/32">
                  {item.format}
                </span>
                <span className="font-mono text-[9px] text-[#FAFAFA]/20">·</span>
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#FAFAFA]/32">
                  {item.role}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reduced-motion active indicator (replaces animation) */}
      {shouldReduceMotion && isActive && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-px bg-[rgba(241,238,231,0.4)]"
        />
      )}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

export const ExpandingColumns: React.FC<ExpandingColumnsProps> = ({ items }) => {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState(false);

  // Authoritative state machine — reuse existing proven controller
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

  // Responsive breakpoint detection
  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  // IntersectionObserver to pause when Work section is offscreen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => setWorkActive(entry.isIntersecting),
      { threshold: 0.05, rootMargin: "200px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [setWorkActive]);

  const hasAnyActive = hoverIndex !== null;
  const indexLabels = items.map((_, i) => String(i + 1).padStart(2, "0"));

  // Screen reader live region content
  const liveText =
    hoverIndex !== null && items[hoverIndex]
      ? `Viewing ${items[hoverIndex].title} — ${items[hoverIndex].genre}`
      : "Selected Work. Hover or focus a project to inspect.";

  return (
    <div ref={containerRef} className="w-full flex flex-col">
      {/* Section header */}
      <WorkEditorialDivider className="mb-6 md:mb-8" />

      {/* Screen reader live region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveText}
      </div>

      {/* ── Desktop: Five Expanding Columns ── */}
      {isDesktop ? (
        <div
          role="region"
          aria-label="Selected Work Exhibition"
          className="flex w-full"
          style={{
            height: "clamp(480px, 70vh, 700px)",
          }}
          // Reset all columns when pointer leaves the Work region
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
              mediaIndex={mediaIndex}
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
        /* ── Mobile: Vertical Accordion ── */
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

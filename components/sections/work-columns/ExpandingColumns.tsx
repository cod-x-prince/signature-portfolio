"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { WorkItem } from "@/content/work";
import { useReelPlaybackController } from "../reel-axis/useReelPlaybackController";
import { WorkEditorialDivider } from "../WorkEditorialDivider";
import { ColumnVideo } from "./ColumnVideo";
import { MobileWorkAccordion } from "./MobileWorkAccordion";

// ─── Flex Ratios ──────────────────────────────────────────────────────────────
//
// Target: active ≈ 40–42%, each inactive ≈ 14.5–15%
// Math: 2.1 / (2.1 + 4 × 0.725) = 2.1 / 5.0 = 42% active, 0.725 / 5.0 = 14.5% each inactive
//
const ACTIVE_FLEX = 2.1;
const INACTIVE_FLEX = 0.725;
const RESTING_FLEX = 1; // all equal at 20% each

// Buttery smooth deceleration curve: instant responsiveness + silky settle
const COL_TRANSITION = "flex 400ms cubic-bezier(0.16, 1, 0.3, 1)";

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
      className="relative h-full flex flex-col overflow-hidden cursor-pointer outline-none border-r border-[rgba(241,238,231,0.12)] last:border-r-0 focus-visible:ring-inset focus-visible:ring-1 focus-visible:ring-[rgba(241,238,231,0.35)]"
      style={{
        flex: flexValue,
        transition: shouldReduceMotion ? "none" : COL_TRANSITION,
        background: "#050505",
        willChange: "flex",
      }}
      onPointerEnter={() => onPointerEnter(index)}
      onPointerLeave={() => onPointerLeave(index)}
      onKeyDown={(e) => onKeyDown(index, e)}
      onFocus={() => onFocus(index)}
    >
      {isActive ? (
        // ── ACTIVE COLUMN: TWO-ZONE EDITORIAL SPREAD ────────────────────────
        //
        // LEFT: Project Information (Number, Title, Category, Summary, Role)
        // RIGHT: Portrait 9:16 Video (Visually anchored to right boundary)
        //
        <motion.div
          key={`col-active-${item.id}`}
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1], delay: 0.02 }}
          className="h-full w-full flex flex-row items-stretch justify-between p-5 lg:p-6 xl:p-7 overflow-hidden min-w-0"
        >
          {/* LEFT ZONE: INFORMATION HIERARCHY */}
          <div className="flex-1 flex flex-col justify-between min-w-0 py-1 pr-5 lg:pr-7 select-none">
            {/* TOP: Number + Title + Category */}
            <div className="shrink-0">
              <span className="block font-mono text-[10px] lg:text-[11px] tracking-[0.24em] text-[#FAFAFA]/40 tabular-nums mb-2.5">
                {indexLabel}
              </span>
              <h3
                className="font-display font-semibold text-[#FAFAFA] leading-[1.06] tracking-tight mb-2"
                style={{ fontSize: "clamp(20px, 2.1vw, 32px)" }}
              >
                {item.title}
              </h3>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#FAFAFA]/50">
                {item.genre}
              </p>
            </div>

            {/* LOWER THIRD: Description / Context (pre-constrained width prevents reflow jitter) */}
            <div className="mt-auto mb-5 max-w-[340px]">
              <p className="font-sans text-[12px] lg:text-[13px] text-[#FAFAFA]/70 leading-relaxed font-normal">
                {item.summary}
              </p>
            </div>

            {/* BOTTOM: Role & Format Metadata */}
            <div className="shrink-0 pt-3 border-t border-[rgba(250,250,250,0.12)]">
              <div className="font-mono text-[9px] lg:text-[10px] uppercase tracking-[0.18em] text-[#FAFAFA]/45 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>{item.format}</span>
                <span className="text-[#FAFAFA]/20 text-[10px]">·</span>
                <span className="truncate">{item.role}</span>
              </div>
            </div>
          </div>

          {/* RIGHT ZONE: PORTRAIT VIDEO (VISUALLY ANCHORED RIGHT) */}
          <div className="shrink-0 flex items-center justify-end self-center h-full">
            <div
              className="relative overflow-hidden bg-[#111111] border border-[rgba(250,250,250,0.15)] shadow-[0_12px_36px_rgba(0,0,0,0.6)] rounded-[2px]"
              style={{
                height: "clamp(280px, 58vh, 500px)",
                maxHeight: "100%",
                aspectRatio: "9 / 16",
                maxWidth: "min(280px, 46%)",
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
          </div>
        </motion.div>
      ) : (
        // ── RESTING / INACTIVE COLUMN ────────────────────────────────────────
        //
        // Clean editorial panel acting as navigation rail:
        // TOP: Project Number
        // MIDDLE: Horizontal readable project title
        // BOTTOM: Subtle category (when in resting state)
        //
        <div className="h-full flex flex-col justify-between px-3.5 lg:px-4.5 pt-5 pb-5 min-w-0 overflow-hidden select-none">
          {/* TOP: Project Number */}
          <span className="block font-mono text-[10px] lg:text-[11px] tracking-[0.2em] text-[#FAFAFA]/35 tabular-nums shrink-0">
            {indexLabel}
          </span>

          {/* MIDDLE: Horizontal Project Title */}
          <div className="my-auto py-2 min-h-0 overflow-hidden">
            <h3
              className="font-display font-medium text-[#FAFAFA]/70 leading-snug w-full transition-colors duration-200"
              style={{
                fontSize: "clamp(12px, 0.95vw, 15px)",
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: hasAnyActive ? 4 : 3,
                overflow: "hidden",
              }}
            >
              {item.title}
            </h3>
          </div>

          {/* BOTTOM: Subtle Category when resting */}
          {!hasAnyActive ? (
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#FAFAFA]/25 shrink-0 truncate">
              {item.genre}
            </p>
          ) : (
            <div className="h-3 shrink-0" aria-hidden="true" />
          )}
        </div>
      )}

      {/* Reduced-motion active indicator */}
      {shouldReduceMotion && isActive && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-[rgba(241,238,231,0.5)]"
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

  // Pause Work media and timers when panel is offscreen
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
    <div ref={containerRef} className="w-full flex flex-col bg-[#050505]">
      {/* Preserved Editorial Section Header */}
      <WorkEditorialDivider className="mb-6 md:mb-8" />

      {/* Screen Reader Live Region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveText}
      </div>

      {isDesktop ? (
        // ── Desktop: Five Expanding Editorial Columns ───────────────────────
        <div
          role="region"
          aria-label="Selected Work Exhibition"
          className="flex w-full bg-[#050505]"
          style={{ height: "clamp(480px, 68vh, 640px)" }}
          // Reset all columns when pointer exits the Work region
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

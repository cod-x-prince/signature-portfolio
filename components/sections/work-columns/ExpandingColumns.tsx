"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { WorkItem } from "@/content/work";
import { useReelPlaybackController } from "../reel-axis/useReelPlaybackController";
import { WorkEditorialDivider } from "../WorkEditorialDivider";
import { ColumnVideo } from "./ColumnVideo";
import { MobileWorkAccordion } from "./MobileWorkAccordion";

// ─── Surface Contrast & Proportions ───────────────────────────────────────────
//
// Hierarchy through contrast:
//   PAGE BACKGROUND:   #050505
//   INACTIVE SURFACE:  #080808
//   ACTIVE SURFACE:    #111111
//   DIVIDERS:          rgba(250, 250, 250, 0.14)
//   ACTIVE BORDER:     rgba(250, 250, 250, 0.26)
//
// Width Ratios:
//   Active ≈ 44% (flex 2.2)
//   Each Inactive ≈ 14% (flex 0.7)
//   Total Flex = 2.2 + 4 × 0.7 = 5.0
//   Resting = equal at 20% each (flex 1)
//
const ACTIVE_FLEX = 2.2;
const INACTIVE_FLEX = 0.7;
const RESTING_FLEX = 1;

// Buttery smooth luxury deceleration curve: immediate initial velocity + silky settle
const COL_TRANSITION = "flex 520ms cubic-bezier(0.16, 1, 0.3, 1), background-color 420ms cubic-bezier(0.16, 1, 0.3, 1), border-color 420ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 320ms cubic-bezier(0.16, 1, 0.3, 1)";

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
      className={`group/col relative h-full flex flex-col overflow-hidden cursor-pointer outline-none border-r border-[rgba(250,250,250,0.14)] last:border-r-0 focus-visible:ring-inset focus-visible:ring-1 focus-visible:ring-[rgba(250,250,250,0.5)] transition-all ${
        isActive
          ? "z-10 shadow-[inset_0_0_0_1px_rgba(250,250,250,0.28)]"
          : "hover:bg-[#0c0c0c] hover:shadow-[inset_0_0_0_1px_rgba(250,250,250,0.12)]"
      }`}
      style={{
        flex: flexValue,
        transition: shouldReduceMotion ? "none" : COL_TRANSITION,
        background: isActive ? "#111111" : "#080808",
        willChange: "flex",
      }}
      onPointerEnter={() => onPointerEnter(index)}
      onPointerLeave={() => onPointerLeave(index)}
      onKeyDown={(e) => onKeyDown(index, e)}
      onFocus={() => onFocus(index)}
    >
      {isActive ? (
        // ── ACTIVE COLUMN: DELIBERATE EDITORIAL SPREAD ──────────────────────
        //
        // LEFT: Structured Information Hierarchy (01 -> Title -> Category -> Description -> Metadata)
        // RIGHT: Large, prominently framed 9:16 Portrait Video anchored to right boundary
        //
        <motion.div
          key={`col-active-${item.id}`}
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
          className="h-full w-full flex flex-row items-stretch justify-between p-6 lg:p-7 xl:p-8 overflow-hidden min-w-0"
        >
          {/* LEFT ZONE: COHESIVE EDITORIAL STORY */}
          <div className="flex-1 flex flex-col justify-between min-w-0 py-1 pr-6 lg:pr-8 select-none">
            {/* Top & Middle Content Group */}
            <div className="flex flex-col">
              {/* Archival Specification Header */}
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1], delay: 0.04 }}
                className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.26em] text-[#FAFAFA]/50 tabular-nums mb-3"
              >
                <span>{indexLabel} / 05</span>
                <span className="text-[#FAFAFA]/20">·</span>
                <span className="text-[#FAFAFA]/40">CATALOGUE SPEC</span>
              </motion.div>

              {/* Project Title — Transitions in as part of panel reveal */}
              <motion.h3
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1], delay: 0.06 }}
                className="font-display font-semibold text-[#FAFAFA] leading-[1.04] tracking-tight mb-2.5"
                style={{ fontSize: "clamp(24px, 2.6vw, 40px)" }}
              >
                {item.title}
              </motion.h3>

              {/* Technical Category Label */}
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1], delay: 0.10 }}
                className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#FAFAFA]/55 mb-4"
              >
                <span>{item.genre}</span>
                <span className="text-[#FAFAFA]/20">·</span>
                <span className="text-[#FAFAFA]/40">FEATURED MOTION</span>
              </motion.div>

              {/* Subtle Hairline Accent */}
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1, scaleX: 0 } : { opacity: 0, scaleX: 0 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1], delay: 0.12 }}
                className="w-8 h-px bg-[rgba(250,250,250,0.22)] mb-5 origin-left"
              />

              {/* Project Description (Pre-constrained width prevents reflow jitter during flex) */}
              <motion.p
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1], delay: 0.14 }}
                className="font-sans text-[13px] lg:text-[14px] text-[#FAFAFA]/80 leading-relaxed font-normal max-w-[28rem]"
              >
                {item.summary}
              </motion.p>
            </div>

            {/* Bottom Metadata Block */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1], delay: 0.18 }}
              className="shrink-0 pt-4 border-t border-[rgba(250,250,250,0.14)] mt-6"
            >
              <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#FAFAFA]/50 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span><span className="text-[#FAFAFA]/30 mr-1.5">SPEC</span>{item.format}</span>
                <span className="text-[#FAFAFA]/20">·</span>
                <span><span className="text-[#FAFAFA]/30 mr-1.5">ROLE</span>{item.role}</span>
                <span className="text-[#FAFAFA]/20">·</span>
                <span className="text-[#FAFAFA]/35">ACTIVE ARCHIVE</span>
              </div>
            </motion.div>
          </div>

          {/* RIGHT ZONE: VISUALLY SIGNIFICANT 9:16 PORTRAIT VIDEO */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
            className="shrink-0 flex items-center justify-end self-center h-full pl-2"
          >
            <div
              className="relative overflow-hidden bg-[#0d0d0d] border border-[rgba(250,250,250,0.22)] shadow-[0_20px_60px_rgba(0,0,0,0.8)] rounded-[2px]"
              style={{
                height: "clamp(320px, 62vh, 540px)",
                maxHeight: "100%",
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
        </motion.div>
      ) : (
        // ── RESTING / INACTIVE COLUMN ────────────────────────────────────────
        //
        // Quiet, legible editorial index:
        // TOP: Project Number + Subtle Arrow
        // MIDDLE: Horizontal Project Title
        // BOTTOM: Subtle category (in resting state)
        //
        <div className="h-full flex flex-col justify-between px-3.5 lg:px-4.5 pt-5 pb-5 min-w-0 overflow-hidden select-none">
          {/* TOP: Project Number + subtle indicator */}
          <div className="shrink-0">
            <div className="flex items-center justify-between">
              <span
                className={`block font-mono text-[11px] tracking-[0.22em] tabular-nums transition-all duration-200 ${
                  hasAnyActive
                    ? "text-[#FAFAFA]/30 group-hover/col:text-[#FAFAFA]/75"
                    : "text-[#FAFAFA]/40 group-hover/col:text-[#FAFAFA]/80 group-hover/col:tracking-[0.24em]"
                }`}
              >
                {indexLabel} / 05
              </span>
              <span className="font-mono text-[10px] text-[#FAFAFA]/20 group-hover/col:text-[#FAFAFA]/65 group-hover/col:translate-x-0.5 group-hover/col:-translate-y-0.5 transition-all duration-200">
                ↗
              </span>
            </div>
            <div className="w-4 h-px bg-[rgba(250,250,250,0.12)] mt-3 group-hover/col:w-6 group-hover/col:bg-[rgba(250,250,250,0.24)] transition-all duration-200" />
          </div>

          {/* MIDDLE: Horizontal Project Title */}
          <div className="my-auto py-2 min-h-0 overflow-hidden">
            <h3
              className={`font-display font-medium leading-snug w-full transition-all duration-200 origin-left group-hover/col:translate-x-1 group-hover/col:scale-[1.015] ${
                hasAnyActive
                  ? "text-[#FAFAFA]/45 group-hover/col:text-[#FAFAFA]/90"
                  : "text-[#FAFAFA]/75 group-hover/col:text-[#FAFAFA]"
              }`}
              style={{
                fontSize: "clamp(13px, 1.1vw, 17px)",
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
          <div className="shrink-0 pt-3 border-t border-[rgba(250,250,250,0.08)]">
            {!hasAnyActive ? (
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#FAFAFA]/30 group-hover/col:text-[#FAFAFA]/55 transition-colors duration-200 shrink-0 truncate">
                {item.genre}
              </p>
            ) : (
              <div className="h-3 shrink-0" aria-hidden="true" />
            )}
          </div>
        </div>
      )}

      {/* Reduced-motion active indicator */}
      {shouldReduceMotion && isActive && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-[rgba(250,250,250,0.6)]"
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

  // Escape key global listener: collapses active column back to resting state
  useEffect(() => {
    if (hoverIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        clearActiveProject();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hoverIndex, clearActiveProject]);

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
          className="flex w-full bg-[#050505] border-y border-[rgba(250,250,250,0.14)]"
          style={{ height: "clamp(500px, 72vh, 680px)" }}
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

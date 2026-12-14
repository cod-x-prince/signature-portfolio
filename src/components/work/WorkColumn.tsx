"use client";

import React from "react";
import { AnimatePresence } from "framer-motion";
import type { FormattedWorkItem } from "./workAdapter";
import type { PlaybackIntent } from "./useWorkAccordion";
import { WorkExpandedContent } from "./WorkExpandedContent";

interface WorkColumnProps {
  item: FormattedWorkItem;
  index: number;
  isActive: boolean;
  hasAnyActive: boolean;
  isVideoMounted: boolean;
  mediaRequestId: number;
  desiredPlayback: PlaybackIntent;
  userGestureUnlocked: boolean;
  shouldReduceMotion: boolean;
  onPointerEnter: (index: number) => void;
  onPointerLeave: (index: number) => void;
  onKeyDown: (index: number, event: React.KeyboardEvent) => void;
  onFocus: (index: number) => void;
  onClick: (index: number) => void;
}

// With 8 columns, 4.5 vs 1.0 allocates ~39% width to the active column
const ACTIVE_FLEX = 4.5;
const INACTIVE_FLEX = 1.0;
const RESTING_FLEX = 1.0;

export const WorkColumn: React.FC<WorkColumnProps> = ({
  item,
  index,
  isActive,
  hasAnyActive,
  isVideoMounted,
  mediaRequestId,
  desiredPlayback,
  userGestureUnlocked,
  shouldReduceMotion,
  onPointerEnter,
  onKeyDown,
  onFocus,
  onClick,
}) => {
  const cardNumber = String(index + 1).padStart(2, "0");

  const flexValue = isActive
    ? ACTIVE_FLEX
    : hasAnyActive
    ? INACTIVE_FLEX
    : RESTING_FLEX;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-expanded={isActive}
      aria-label={`Project: ${item.title}`}
      className={`group/col relative h-full flex flex-col min-w-0 overflow-hidden cursor-pointer outline-none border-r border-[rgba(21,21,21,0.16)] last:border-r-0 focus-visible:ring-inset focus-visible:ring-1 focus-visible:ring-[#151515] ${
        isActive
          ? "z-10 bg-[#FFFFFF] shadow-[0_12px_40px_rgba(0,0,0,0.06),inset_0_0_0_1px_rgba(21,21,21,0.14)]"
          : "bg-transparent hover:bg-[#F2F0EB]/60"
      }`}
      style={{
        flexGrow: flexValue,
        flexShrink: 1,
        flexBasis: "0%",
        transition:
          "flex-grow 450ms cubic-bezier(0.22, 1, 0.36, 1), background-color 350ms cubic-bezier(0.22, 1, 0.36, 1), border-color 350ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 350ms cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "flex-grow",
      }}
      onPointerEnter={() => onPointerEnter(index)}
      onKeyDown={(e) => onKeyDown(index, e)}
      onFocus={() => onFocus(index)}
      onClick={() => onClick(index)}
    >
      <div
        style={{ containerType: "inline-size" }}
        className="relative h-full flex flex-col justify-between p-3.5 sm:p-4 lg:p-5 xl:p-6 2xl:p-7 select-none overflow-hidden w-full"
      >
        {/* ── GIANT CENTERED CARD NUMBER (Zero-lag container-query sizing, light outline stroke) ── */}
        {!isActive && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
          >
            <span
              style={{
                fontSize: "clamp(2.4rem, 50cqw, 8.5rem)",
                color: "transparent",
                WebkitTextFillColor: "transparent",
                WebkitTextStroke: "1.25px #000000",
                opacity: 0.4,
              }}
              className="font-display font-bold leading-[0.88] tracking-[-0.045em] tabular-nums select-none"
            >
              {cardNumber}
            </span>
          </div>
        )}

        {/* ── UPPER CONTENT REGION (Project Heading) ── */}
        <div className="relative z-10 w-full flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0 flex-1">
            <h3
              className={`font-display font-semibold uppercase transition-colors duration-200 break-normal ${
                isActive
                  ? "text-[18px] sm:text-[21px] lg:text-[24px] xl:text-[28px] leading-[1.12] tracking-tight text-[#151515]"
                  : hasAnyActive
                  ? "text-[12px] sm:text-[13px] lg:text-[12.5px] xl:text-[14px] leading-[1.18] tracking-[0.01em] [word-spacing:0.12em] text-[#151515]/45 group-hover/col:text-[#151515]/80"
                  : "text-[13px] sm:text-[14px] lg:text-[13.5px] xl:text-[15.5px] 2xl:text-[18px] leading-[1.18] tracking-[0.01em] [word-spacing:0.12em] text-[#151515] group-hover/col:text-black"
              }`}
            >
              {item.titleUppercase}
            </h3>
          </div>
        </div>

        {/* ── EXPANDED CONTENT AREA ── */}
        <AnimatePresence>
          {isActive && (
            <WorkExpandedContent
              item={item}
              isVideoMounted={isVideoMounted}
              mediaRequestId={mediaRequestId}
              desiredPlayback={desiredPlayback}
              userGestureUnlocked={userGestureUnlocked}
              shouldReduceMotion={shouldReduceMotion}
            />
          )}
        </AnimatePresence>

        {/* ── ARCHITECTURAL CORNER FRAMING TICKS ── */}
        {isActive && (
          <>
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#151515] pointer-events-none"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#151515] pointer-events-none"
            />
          </>
        )}
      </div>
    </div>
  );
};

export default WorkColumn;

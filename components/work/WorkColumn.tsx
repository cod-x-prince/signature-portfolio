"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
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

const ACTIVE_FLEX = 2.4;
const INACTIVE_FLEX = 1.0;
const RESTING_FLEX = 1.0;

const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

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
  // Proportional horizontal redistribution:
  // Active column expands to ~37.5-40% (2.4 flex), inactive columns contract to ~15.6% (1.0 flex).
  // When no column is active, all columns rest at equal width (1.0 flex each = 20%).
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
      aria-label={`Project ${item.indexLabel}: ${item.title}`}
      className={`group/col relative h-full flex flex-col min-w-0 overflow-hidden cursor-pointer outline-none border-r border-[rgba(21,21,21,0.16)] last:border-r-0 focus-visible:ring-inset focus-visible:ring-1 focus-visible:ring-[#151515] ${
        isActive
          ? "z-10 bg-[#FFFFFF] shadow-[0_12px_40px_rgba(0,0,0,0.06),inset_0_0_0_1px_rgba(21,21,21,0.14)]"
          : "bg-[#F1EEE7] hover:bg-[#EAE6DD]/70"
      }`}
      style={{
        flexGrow: flexValue,
        flexShrink: 1,
        flexBasis: "0%",
        transition:
          "flex-grow 700ms cubic-bezier(0.22, 1, 0.36, 1), background-color 450ms cubic-bezier(0.22, 1, 0.36, 1), border-color 450ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 400ms cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "flex-grow",
      }}
      onPointerEnter={() => onPointerEnter(index)}
      onKeyDown={(e) => onKeyDown(index, e)}
      onFocus={() => onFocus(index)}
      onClick={() => onClick(index)}
    >
      <div className="relative h-full flex flex-col justify-between p-4 sm:p-5 lg:p-6 xl:p-8 2xl:p-9 select-none overflow-hidden w-full">
        {/* ── UPPER CONTENT REGION (Index Numeral, Header Label, Resting Title) ── */}
        <div className="w-full flex items-start justify-between gap-4 shrink-0">
          <div className="flex flex-col items-start min-w-0">
            {/* Sequence A: Active Index Numeral (Starts ~0ms) */}
            <motion.div
              initial={false}
              animate={{
                scale: isActive ? 1.0 : 0.82,
              }}
              transition={{ duration: 0.45, ease: MOTION_EASE }}
              className="origin-top-left shrink-0"
            >
              <span
                className={`leading-none block transition-colors duration-300 ${
                  isActive
                    ? "font-display font-semibold text-[38px] sm:text-[46px] lg:text-[54px] xl:text-[62px] tracking-tight text-[#151515]"
                    : hasAnyActive
                    ? "font-mono font-medium text-[11px] xl:text-[12px] tracking-[0.18em] text-[#151515]/40"
                    : "font-mono font-medium text-[12px] xl:text-[13px] tracking-[0.2em] text-[#151515]/65"
                }`}
              >
                {item.indexLabel}
              </span>
            </motion.div>

            {/* Resting Project Title (Visible only when column is not active) */}
            <motion.div
              initial={false}
              animate={{
                opacity: isActive ? 0 : 1,
                y: isActive ? -6 : 0,
              }}
              transition={{
                duration: isActive ? 0.15 : 0.35,
                delay: isActive ? 0 : 0.14,
                ease: MOTION_EASE,
              }}
              className={isActive ? "pointer-events-none absolute" : "mt-2 sm:mt-3"}
            >
              <h3
                className={`font-display font-semibold uppercase leading-[1.12] tracking-tight transition-colors duration-200 break-words ${
                  hasAnyActive
                    ? "text-[14px] sm:text-[15px] lg:text-[16px] xl:text-[17px] text-[#151515]/45 group-hover/col:text-[#151515]/80"
                    : "text-[18px] sm:text-[20px] lg:text-[22px] xl:text-[24px] 2xl:text-[26px] text-[#151515] group-hover/col:text-black"
                }`}
              >
                {item.titleUppercase}
              </h3>
            </motion.div>
          </div>

          {/* Sequence B: Project Heading at Top-Right (Starts ~80ms) */}
          <motion.div
            initial={false}
            animate={{
              opacity: isActive ? 1 : 0,
              x: isActive ? 0 : 14,
            }}
            transition={{
              duration: isActive ? 0.45 : 0.16,
              delay: isActive ? 0.08 : 0,
              ease: MOTION_EASE,
            }}
            className="pt-1.5 shrink-0"
          >
            <span className="font-mono text-[13px] sm:text-[15px] lg:text-[17px] xl:text-[19px] 2xl:text-[21px] font-semibold tracking-[0.2em] text-[#151515] uppercase">
              {item.headerLabel}
            </span>
          </motion.div>
        </div>

        {/* ── EXPANDED CONTENT AREA (Sequences C, D, E) ── */}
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

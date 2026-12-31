"use client";

import React from "react";
import { motion } from "framer-motion";
import type { FormattedWorkItem } from "./workAdapter";
import type { PlaybackIntent } from "./useWorkAccordion";
import { WorkMediaPreview } from "./WorkMediaPreview";

interface WorkExpandedContentProps {
  item: FormattedWorkItem;
  isVideoMounted: boolean;
  mediaRequestId: number;
  desiredPlayback: PlaybackIntent;
  userGestureUnlocked: boolean;
  shouldReduceMotion?: boolean;
}

const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const WorkExpandedContent: React.FC<WorkExpandedContentProps> = ({
  item,
  isVideoMounted,
  mediaRequestId,
  desiredPlayback,
  userGestureUnlocked,
  shouldReduceMotion = false,
}) => {
  return (
    <motion.div
      key={`expanded-content-${item.id}`}
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: 0.16, ease: MOTION_EASE },
      }}
      className="flex-1 flex flex-col justify-between w-full min-h-0 select-none overflow-hidden pt-2"
    >
      {/* ── MAIN CONTENT AREA (Left Structured Specs, Right 9:16 Media Stage) ── */}
      <div className="w-full flex-1 min-h-0 grid grid-cols-[minmax(175px,225px)_minmax(0,1fr)] xl:grid-cols-[minmax(195px,250px)_minmax(0,1fr)] grid-rows-[minmax(0,1fr)] items-center gap-4 xl:gap-6 py-1.5">
        {/* Left Region — Redesigned Editorial Spec List */}
        <div className="min-w-0 max-w-[225px] xl:max-w-[250px] pr-1">
          <ul className="divide-y divide-[rgba(21,21,21,0.1)] border-y border-[rgba(21,21,21,0.1)]">
            {item.specs.map((spec, idx) => (
              <motion.li
                key={`${item.id}-spec-${spec.label}`}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8, x: -6 }}
                animate={{ opacity: 1, y: 0, x: 0 }}
                transition={{
                  duration: 0.4,
                  delay: shouldReduceMotion ? 0 : 0.14 + idx * 0.035,
                  ease: MOTION_EASE,
                }}
                className="py-2 xl:py-2.5 flex flex-col gap-0.5"
              >
                <span className="font-mono text-[9.5px] xl:text-[10px] uppercase tracking-[0.18em] text-[#151515]/50">
                  {spec.label}
                </span>
                <span className="font-sans font-medium text-[12.5px] sm:text-[13px] lg:text-[13.5px] xl:text-[14.5px] leading-snug text-[#151515]">
                  {spec.value}
                </span>
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Right Region — 9:16 Media Preview */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94, x: 16 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{
            duration: 0.5,
            delay: shouldReduceMotion ? 0 : 0.22,
            ease: MOTION_EASE,
          }}
          style={{ containerType: "size" }}
          className="h-full w-full min-h-0 min-w-0 flex items-center justify-center"
        >
          <div
            onContextMenu={(e) => e.preventDefault()}
            className="relative overflow-hidden bg-[#111111] border border-[rgba(21,21,21,0.16)] shadow-[0_16px_48px_rgba(0,0,0,0.12)] aspect-[9/16]"
            style={{
              width: "min(100cqw, calc(100cqh * 9 / 16), 380px)",
            }}
          >
            {isVideoMounted && (
              <WorkMediaPreview
                item={item}
                mediaRequestId={mediaRequestId}
                desiredPlayback={desiredPlayback}
                userGestureUnlocked={userGestureUnlocked}
              />
            )}
          </div>
        </motion.div>
      </div>

      {/* ── LOWER PROBLEM & SOLUTION REGION ── */}
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.45,
          delay: shouldReduceMotion ? 0 : 0.3,
          ease: MOTION_EASE,
        }}
        className="w-full shrink-0 pt-3 border-t border-[rgba(21,21,21,0.12)]"
      >
        <div className="grid grid-cols-2 gap-5 xl:gap-7">
          <div className="min-w-0">
            <span className="inline-block px-2 py-0.5 rounded-[2px] bg-[#151515] text-[#F1EEE7] font-mono text-[10px] xl:text-[10.5px] font-semibold uppercase tracking-[0.18em] mb-1.5">
              Problem
            </span>
            <p className="font-sans text-[12.5px] sm:text-[13px] xl:text-[13.5px] leading-[1.48] text-[#151515]/85">
              {item.problem}
            </p>
          </div>
          <div className="min-w-0">
            <span className="inline-block px-2 py-0.5 rounded-[2px] bg-[#151515] text-[#F1EEE7] font-mono text-[10px] xl:text-[10.5px] font-semibold uppercase tracking-[0.18em] mb-1.5">
              Outcome
            </span>
            <p className="font-sans text-[12.5px] sm:text-[13px] xl:text-[13.5px] leading-[1.48] text-[#151515]/85">
              {item.outcome || item.solution}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default WorkExpandedContent;

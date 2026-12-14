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
      className="flex-1 flex flex-col justify-between w-full min-h-0 select-none overflow-hidden"
    >
      {/* ── MAIN CONTENT AREA (Left Metadata Descriptors, Right 9:16 Media Stage) ── */}
      <div className="w-full flex flex-row items-center justify-between gap-6 xl:gap-8 my-auto py-2 min-h-0 flex-1">
        {/* Left Region — Sequence C: Staggered Metadata Descriptors (Starts ~160ms) */}
        <div className="flex-[1.15] flex flex-col justify-center min-w-0 pr-3 sm:pr-4 lg:pr-6">
          <ul className="space-y-2 sm:space-y-2.5 xl:space-y-3">
            {item.descriptors.map((desc, idx) => (
              <motion.li
                key={`${item.id}-desc-${idx}`}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10, x: -8 }}
                animate={{ opacity: 1, y: 0, x: 0 }}
                transition={{
                  duration: 0.45,
                  delay: shouldReduceMotion ? 0 : 0.16 + idx * 0.035,
                  ease: MOTION_EASE,
                }}
                className="font-display font-semibold text-[11.5px] sm:text-[12.5px] lg:text-[13.5px] xl:text-[14.5px] 2xl:text-[15.5px] tracking-tight leading-[1.38] text-[#151515] uppercase"
              >
                {desc}
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Right Region — Sequence D: Media Preview (Dominant visual centerpiece, Starts ~240ms) */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94, x: 16 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{
            duration: 0.50,
            delay: shouldReduceMotion ? 0 : 0.24,
            ease: MOTION_EASE,
          }}
          className="shrink-0 flex items-center justify-center self-center"
        >
          <div
            className="relative overflow-hidden bg-[#111111] border border-[rgba(21,21,21,0.16)] shadow-[0_16px_48px_rgba(0,0,0,0.12)]"
            style={{
              height: "clamp(380px, 56vh, 640px)",
              width: "auto",
              aspectRatio: "9 / 16",
              maxWidth: "min(36vw, 360px)",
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

      {/* ── LOWER NARRATIVE REGION — Sequence E: Bottom Narrative (Starts ~340ms) ── */}
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.45,
          delay: shouldReduceMotion ? 0 : 0.34,
          ease: MOTION_EASE,
        }}
        className="w-full shrink-0 pt-2.5 sm:pt-3 border-t border-[rgba(21,21,21,0.08)]"
      >
        {/* Authentic Project Summary Lead */}
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="font-mono text-[12px] sm:text-[13px] xl:text-[14px] 2xl:text-[15px] tracking-wide uppercase leading-relaxed text-[#151515]/90 flex-1 min-w-0">
            {item.narrativeLead}
          </p>
          <a
            href={`/work/${item.id}`}
            onClick={(e) => e.stopPropagation()}
            className="shrink-0 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#151515] underline underline-offset-4 decoration-[#151515]/40 hover:decoration-[#151515]"
          >
            View Case Study ↗
          </a>
        </div>

        {/* Problem / Contribution / Outcome Grid */}
        {(item.problemText || item.outcomeText) && (
          <div className="grid grid-cols-2 gap-4 mt-2 pt-2 border-t border-[rgba(21,21,21,0.06)]">
            {item.problemText && (
              <div>
                <span className="font-mono text-[9px] sm:text-[10px] xl:text-[11px] uppercase tracking-[0.22em] text-[#151515]/50 block">
                  {'// PROBLEM'}
                </span>
                <p className="font-mono text-[10.5px] sm:text-[11.5px] xl:text-[12.5px] uppercase tracking-wider leading-snug text-[#151515]/80 line-clamp-2 mt-0.5">
                  {item.problemText}
                </p>
              </div>
            )}
            {item.outcomeText && (
              <div>
                <span className="font-mono text-[9px] sm:text-[10px] xl:text-[11px] uppercase tracking-[0.22em] text-[#151515]/50 block">
                  {'// OUTCOME'}
                </span>
                <p className="font-mono text-[10.5px] sm:text-[11.5px] xl:text-[12.5px] uppercase tracking-wider leading-snug text-[#151515]/80 line-clamp-2 mt-0.5">
                  {item.outcomeText}
                </p>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default WorkExpandedContent;

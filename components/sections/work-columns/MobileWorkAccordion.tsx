"use client";

import React, { useRef, useEffect, useCallback } from "react";
import type { WorkItem } from "@/content/work";

interface MobileVideoProps {
  videoUrl: string;
  posterUrl: string;
  shouldPlay: boolean;
  title: string;
}

const MobileVideo: React.FC<MobileVideoProps> = ({ videoUrl, posterUrl, shouldPlay, title }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (shouldPlay) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [shouldPlay]);

  // Teardown on unmount — prevent iOS WebKit decoder exhaustion
  useEffect(() => {
    const v = videoRef.current;
    return () => {
      if (v) {
        v.pause();
        v.removeAttribute("src");
        v.load();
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
      className="w-full h-full object-cover transition-opacity duration-[350ms]"
      aria-label={`Preview video for ${title}`}
    />
  );
};

// ─── Props ───────────────────────────────────────────────────────────────────

interface MobileWorkAccordionProps {
  items: WorkItem[];
  activeIndex: number | null;
  desiredPlayback: "PLAY" | "PAUSE";
  onActivate: (index: number) => void;
  onDeactivate: () => void;
}

export const MobileWorkAccordion: React.FC<MobileWorkAccordionProps> = ({
  items,
  activeIndex,
  desiredPlayback,
  onActivate,
  onDeactivate,
}) => {
  const handleRowClick = useCallback(
    (i: number) => {
      if (activeIndex === i) {
        onDeactivate();
      } else {
        onActivate(i);
      }
    },
    [activeIndex, onActivate, onDeactivate]
  );

  return (
    <div
      role="region"
      aria-label="Selected Work Exhibition"
      className="w-full flex flex-col"
    >
      {items.map((item, i) => {
        const isActive = activeIndex === i;
        const indexLabel = String(i + 1).padStart(2, "0");

        return (
          <div
            key={item.id}
            className="w-full border-b border-[rgba(241,238,231,0.10)]"
          >
            {/* Row Header */}
            <button
              type="button"
              aria-expanded={isActive}
              aria-controls={`mobile-work-panel-${item.id}`}
              onClick={() => handleRowClick(i)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && isActive) {
                  e.preventDefault();
                  onDeactivate();
                }
              }}
              className="w-full flex items-baseline justify-between py-4 px-0 text-left outline-none group focus-visible:ring-1 focus-visible:ring-[rgba(241,238,231,0.5)] cursor-pointer"
            >
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-[10px] text-[#FAFAFA]/35 tabular-nums leading-none">
                  {indexLabel}
                </span>
                <h4 className="font-display text-base font-semibold text-[#FAFAFA] tracking-tight uppercase leading-tight">
                  {item.title}
                </h4>
              </div>
              <span
                aria-hidden="true"
                className="font-mono text-[10px] uppercase tracking-wider text-[#FAFAFA]/35 shrink-0 ml-4 transition-opacity duration-200"
              >
                {isActive ? "▲" : "▼"}
              </span>
            </button>

            {/* Expanded Panel */}
            <div
              id={`mobile-work-panel-${item.id}`}
              role="region"
              aria-label={`${item.title} detail`}
              hidden={!isActive}
              className={isActive ? "block pb-6" : "hidden"}
            >
              {/* Genre tag */}
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FAFAFA]/40 mb-4">
                {item.genre}
              </div>

              {/* 9:16 Video */}
              <div className="flex justify-center mb-4">
                <div className="relative w-full max-w-[220px] aspect-[9/16] overflow-hidden bg-[#111111] border border-[rgba(250,250,250,0.15)] shadow-[0_8px_24px_rgba(0,0,0,0.6)] rounded-[2px]">
                  {isActive && (
                    <MobileVideo
                      videoUrl={item.videoUrl}
                      posterUrl={item.posterUrl}
                      shouldPlay={desiredPlayback === "PLAY"}
                      title={item.title}
                    />
                  )}
                </div>
              </div>

              {/* Description */}
              <p className="font-sans text-[13px] text-[#FAFAFA]/60 leading-relaxed mb-3">
                {item.summary}
              </p>

              {/* Metadata */}
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FAFAFA]/35">
                  {item.format}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FAFAFA]/35">
                  {item.role}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MobileWorkAccordion;

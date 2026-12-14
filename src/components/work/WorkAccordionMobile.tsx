"use client";

import React, { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { FormattedWorkItem } from "./workAdapter";
import type { PlaybackIntent } from "./useWorkAccordion";
import { VideoWatermarkOverlay } from "@/components/shared/VideoWatermarkOverlay";
import { useSignedMediaUrl } from "@/hooks/useSignedMediaUrl";

interface MobileVideoProps {
  videoUrl: string;
  posterUrl: string;
  shouldPlay: boolean;
  title: string;
}

const MobileVideo: React.FC<MobileVideoProps> = ({ videoUrl, posterUrl, shouldPlay, title }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const { signedUrl } = useSignedMediaUrl(videoUrl, { enabled: true });

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !signedUrl) return;
    if (shouldPlay) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [shouldPlay, signedUrl]);

  // Teardown on unmount to prevent iOS WebKit decoder exhaustion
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
    <div
      onContextMenu={(e) => e.preventDefault()}
      className="relative w-full h-full"
    >
      <video
        ref={videoRef}
        src={signedUrl}
        poster={posterUrl}
        playsInline
        loop
        muted
        preload="metadata"
        controlsList="nodownload"
        disablePictureInPicture
        onContextMenu={(e) => e.preventDefault()}
        className="w-full h-full object-cover transition-opacity duration-300"
        aria-label={`Preview video for ${title}`}
      />
      <VideoWatermarkOverlay className="bottom-2.5 right-3 z-[15]" />
    </div>
  );
};

interface WorkAccordionMobileProps {
  items: FormattedWorkItem[];
  activeIndex: number | null;
  desiredPlayback: PlaybackIntent;
  onActivate: (index: number) => void;
  onDeactivate: () => void;
  shouldReduceMotion: boolean;
}

export const WorkAccordionMobile: React.FC<WorkAccordionMobileProps> = ({
  items,
  activeIndex,
  desiredPlayback,
  onActivate,
  onDeactivate,
  shouldReduceMotion,
}) => {
  const handleToggle = (index: number) => {
    if (activeIndex === index) {
      onDeactivate();
    } else {
      onActivate(index);
    }
  };

  return (
    <div
      role="region"
      aria-label="Selected Work Exhibition"
      className="w-full flex flex-col border-t border-[rgba(21,21,21,0.16)] bg-[#F1EEE7]"
    >
      {items.map((item, i) => {
        const isActive = activeIndex === i;

        return (
          <div
            key={item.id}
            className="w-full border-b border-[rgba(21,21,21,0.16)] overflow-hidden"
          >
            {/* Row Accordion Header Button */}
            <button
              type="button"
              aria-expanded={isActive}
              aria-controls={`mobile-work-panel-${item.id}`}
              onClick={() => handleToggle(i)}
              className="w-full flex items-center justify-between py-5 px-4 text-left outline-none group cursor-pointer focus-visible:ring-1 focus-visible:ring-[#151515]"
            >
              <div className="min-w-0">
                <h4
                  className={`font-display text-[16px] sm:text-[18px] uppercase tracking-tight leading-tight transition-colors duration-200 truncate ${
                    isActive ? "text-[#151515] font-semibold" : "text-[#151515]/75 group-hover:text-[#151515]"
                  }`}
                >
                  {item.titleUppercase}
                </h4>
              </div>

              <span
                aria-hidden="true"
                className={`font-mono text-[11px] uppercase tracking-wider shrink-0 ml-3 transition-colors duration-200 ${
                  isActive ? "text-[#151515] font-semibold" : "text-[#151515]/40"
                }`}
              >
                {isActive ? "[-]" : "[+]"}
              </span>
            </button>

            {/* Expandable Project Panel */}
            <AnimatePresence initial={false}>
              {isActive && (
                <motion.div
                  id={`mobile-work-panel-${item.id}`}
                  role="region"
                  aria-label={`${item.title} detail`}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="px-4 pb-6 pt-1 bg-[#FFFFFF] border-t border-[rgba(21,21,21,0.08)]"
                >
                  {/* Active Header Tag */}
                  <div className="mb-4 pt-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#151515]/60">
                      {item.subtitle}
                    </span>
                  </div>

                  {/* 9:16 Video Preview Stage */}
                  <div className="flex justify-center mb-5">
                    <div
                      onContextMenu={(e) => e.preventDefault()}
                      className="relative overflow-hidden bg-[#111111] border border-[rgba(21,21,21,0.16)] shadow-lg"
                      style={{
                        width: "min(78vw, 320px)",
                        aspectRatio: "9 / 16",
                        height: "auto",
                      }}
                    >
                      <MobileVideo
                        videoUrl={item.videoUrl}
                        posterUrl={item.posterUrl}
                        shouldPlay={desiredPlayback === "PLAY"}
                        title={item.title}
                      />
                    </div>
                  </div>

                  {/* Structured Spec List */}
                  <div className="mb-4">
                    <ul className="divide-y divide-[rgba(21,21,21,0.1)] border-y border-[rgba(21,21,21,0.1)]">
                      {item.specs.map((spec) => (
                        <li
                          key={`mobile-spec-${item.id}-${spec.label}`}
                          className="py-2 flex items-baseline justify-between gap-4"
                        >
                          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#151515]/50 shrink-0">
                            {spec.label}
                          </span>
                          <span className="font-sans font-medium text-[13px] text-[#151515] text-right">
                            {spec.value}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Problem & Outcome */}
                  <div className="pt-3 border-t border-[rgba(21,21,21,0.1)]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="inline-block px-2 py-0.5 rounded-[2px] bg-[#151515] text-[#F1EEE7] font-mono text-[10px] font-semibold uppercase tracking-[0.18em] mb-1.5">
                          Problem
                        </span>
                        <p className="font-sans text-[13px] leading-[1.5] text-[#151515]/85">
                          {item.problem}
                        </p>
                      </div>
                      <div>
                        <span className="inline-block px-2 py-0.5 rounded-[2px] bg-[#151515] text-[#F1EEE7] font-mono text-[10px] font-semibold uppercase tracking-[0.18em] mb-1.5">
                          Outcome
                        </span>
                        <p className="font-sans text-[13px] leading-[1.5] text-[#151515]/85">
                          {item.outcome || item.solution}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

export default WorkAccordionMobile;

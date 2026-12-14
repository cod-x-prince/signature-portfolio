"use client";

import React, { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { FormattedWorkItem } from "./workAdapter";
import type { PlaybackIntent } from "./useWorkAccordion";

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
    <video
      ref={videoRef}
      src={videoUrl}
      poster={posterUrl}
      playsInline
      loop
      muted
      preload="metadata"
      className="w-full h-full object-cover transition-opacity duration-300"
      aria-label={`Preview video for ${title}`}
    />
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
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  className={`font-mono text-[11px] tabular-nums tracking-[0.2em] uppercase shrink-0 transition-colors duration-200 ${
                    isActive ? "text-[#151515] font-semibold" : "text-[#151515]/50 font-medium"
                  }`}
                >
                  {item.indexLabel}
                </span>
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
                  <div className="flex items-center justify-between gap-3 mb-4 pt-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#151515]/60">
                      {item.headerLabel}
                    </span>
                    <a
                      href={`/work/${item.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#151515] underline underline-offset-4 decoration-[#151515]/40 hover:decoration-[#151515]"
                    >
                      View Case Study ↗
                    </a>
                  </div>

                  {/* 9:16 Video Preview Stage (Scaled for prominence) */}
                  <div className="flex justify-center mb-5">
                    <div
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

                  {/* Metadata Descriptors */}
                  <div className="mb-4">
                    <ul className="space-y-1.5">
                      {item.descriptors.map((desc, idx) => (
                        <li
                          key={`mobile-desc-${item.id}-${idx}`}
                          className="font-display font-semibold text-[12px] sm:text-[13px] tracking-tight leading-snug text-[#151515] uppercase"
                        >
                          {desc}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Editorial Narrative */}
                  <div className="pt-3 border-t border-[rgba(21,21,21,0.08)]">
                    <p className="font-mono text-[11px] uppercase tracking-wide leading-relaxed text-[#151515]/85">
                      {item.narrativeLead}
                    </p>
                    {(item.problemText || item.outcomeText) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 pt-2 border-t border-[rgba(21,21,21,0.06)]">
                        {item.problemText && (
                          <div>
                            <span className="font-mono text-[8px] uppercase tracking-widest text-[#151515]/45 block">
                              {'// PROBLEM'}
                            </span>
                            <p className="font-mono text-[9.5px] uppercase tracking-wider leading-snug text-[#151515]/75 mt-0.5">
                              {item.problemText}
                            </p>
                          </div>
                        )}
                        {item.outcomeText && (
                          <div>
                            <span className="font-mono text-[8px] uppercase tracking-widest text-[#151515]/45 block">
                              {'// OUTCOME'}
                            </span>
                            <p className="font-mono text-[9.5px] uppercase tracking-wider leading-snug text-[#151515]/75 mt-0.5">
                              {item.outcomeText}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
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

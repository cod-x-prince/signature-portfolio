"use client";

import React, { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { FormattedWorkItem } from "./workAdapter";
import { FlexCarousel, type FlexCarouselItem } from "./FlexCarousel";

interface WorkCarouselMobileProps {
  items: FormattedWorkItem[];
}

interface ZoomOrigin {
  deltaY: number;
  scale: number;
}

export const WorkCarouselMobile: React.FC<WorkCarouselMobileProps> = ({ items }) => {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [activeIndex, setActiveIndex] = useState(0);
  const [videoModalItem, setVideoModalItem] = useState<FormattedWorkItem | null>(null);
  const [zoomOrigin, setZoomOrigin] = useState<ZoomOrigin>({ deltaY: -40, scale: 0.65 });
  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const carouselItems: FlexCarouselItem[] = useMemo(
    () =>
      items.map((item) => ({
        src: item.posterUrl,
        alt: `${item.title} — ${item.niche}`,
        title: item.title,
        subtitle: item.subtitle,
      })),
    [items]
  );

  const activeItem = items[activeIndex] ?? items[0];

  const openModalWithZoom = useCallback((target: FormattedWorkItem) => {
    if (typeof window !== "undefined" && stageRef.current) {
      const stageRect = stageRef.current.getBoundingClientRect();
      const cardH = stageRect.height * 0.78;
      const stageCenterY = stageRect.top + stageRect.height / 2;
      const modalVideoW = Math.min(window.innerWidth * 0.86, 340, window.innerHeight * 0.74 * (9 / 16));
      const modalVideoH = modalVideoW * (16 / 9);
      const modalCenterY = window.innerHeight / 2 + 22;
      const deltaY = Math.round(stageCenterY - modalCenterY);
      const scale = Math.max(0.38, Math.min(0.86, cardH / Math.max(modalVideoH, 1)));
      setZoomOrigin({ deltaY, scale });
    }
    setVideoModalItem(target);
  }, []);

  const closeModal = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setVideoModalItem(null);
  }, []);

  const handleCarouselChange = useCallback((idx: number) => {
    setActiveIndex((prev) => (prev === idx ? prev : idx));
  }, []);

  const handleCarouselSelect = useCallback(
    (idx: number) => {
      const target = items[idx];
      if (target) openModalWithZoom(target);
    },
    [items, openModalWithZoom]
  );

  useEffect(() => {
    if (!videoModalItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [videoModalItem, closeModal]);

  if (!activeItem) return null;

  return (
    <div
      role="region"
      aria-label="Selected Work Exhibition"
      className="w-full flex flex-col gap-4 pb-6"
    >
      {/* ── LIQUID BEND WEBGL CAROUSEL STAGE ── */}
      <div
        ref={stageRef}
        className="relative w-full h-[clamp(270px,42vh,380px)] border-y border-[rgba(21,21,21,0.14)] bg-[#ECE8DF]"
      >
        <FlexCarousel
          items={carouselItems}
          preset="liquid"
          intro="rise"
          fit="portrait"
          cardHeight={0.78}
          gap={14}
          radius={6}
          squeeze={0}
          focusOnClick={false}
          captions={false}
          captureWheel={false}
          onChange={handleCarouselChange}
          onSelect={handleCarouselSelect}
        />
      </div>

      {/* ── SYNCED ACTIVE PROJECT READOUT ── */}
      <div className="px-1 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#151515]/55 tabular-nums block mb-0.5">
              {String(activeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")} · Swipe or tap card
            </span>
            <h3 className="font-display font-semibold text-xl sm:text-2xl uppercase tracking-tight text-[#151515] truncate">
              {activeItem.titleUppercase}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => openModalWithZoom(activeItem)}
            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#151515] text-[#F1EEE7] font-mono text-[10px] uppercase tracking-[0.16em] cursor-pointer hover:bg-black transition-colors"
          >
            <span>Watch Reel</span>
            <span aria-hidden="true">▶</span>
          </button>
        </div>

        {/* 4 Structured Spec Rows (min-height avoids vertical jitter on rapid switch) */}
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 py-3 min-h-[112px] border-y border-[rgba(21,21,21,0.12)] content-start">
          {activeItem.specs.map((spec) => (
            <li key={`${activeItem.id}-${spec.label}`} className="min-w-0">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#151515]/50 block">
                {spec.label}
              </span>
              <span className="font-sans font-medium text-[12.5px] leading-snug text-[#151515] block mt-0.5">
                {spec.value}
              </span>
            </li>
          ))}
        </ul>

        {/* Highlighted Problem & Outcome (stable height prevents page shake while swiping) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 min-h-[126px]">
          <div>
            <span className="inline-block px-2 py-0.5 rounded-[2px] bg-[#151515] text-[#F1EEE7] font-mono text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
              Problem
            </span>
            <p className="font-sans text-[12.5px] leading-[1.48] text-[#151515]/85">
              {activeItem.problem}
            </p>
          </div>
          <div>
            <span className="inline-block px-2 py-0.5 rounded-[2px] bg-[#151515] text-[#F1EEE7] font-mono text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
              Outcome
            </span>
            <p className="font-sans text-[12.5px] leading-[1.48] text-[#151515]/85">
              {activeItem.outcome || activeItem.solution}
            </p>
          </div>
        </div>
      </div>

      {/* ── REEL PLAYBACK MODAL WITH SMOOTH ZOOM IN / ZOOM OUT ── */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {videoModalItem && (
              <motion.div
                key="work-reel-modal"
                role="dialog"
                aria-modal="true"
                aria-label={`${videoModalItem.title} video player`}
                onClick={closeModal}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: shouldReduceMotion ? 0.16 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-4"
              >
                <motion.div
                  onClick={(e) => e.stopPropagation()}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0, scale: 0.92 }
                      : { opacity: 0, y: zoomOrigin.deltaY, scale: zoomOrigin.scale }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0, scale: 0.92 }
                      : { opacity: 0, y: zoomOrigin.deltaY, scale: zoomOrigin.scale }
                  }
                  transition={{ duration: shouldReduceMotion ? 0.18 : 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex flex-col items-center gap-3 origin-center"
                >
                  <div className="w-[min(86vw,340px,calc(74dvh*9/16))] flex items-center justify-between text-[#F1EEE7]">
                    <span className="font-display font-semibold text-sm uppercase tracking-wide truncate pr-2">
                      {videoModalItem.title}
                    </span>
                    <button
                      type="button"
                      onClick={closeModal}
                      aria-label="Close video player"
                      className="shrink-0 px-3 py-1 rounded-full border border-white/25 font-mono text-[10px] uppercase tracking-widest text-white/90 hover:bg-white/10 cursor-pointer"
                    >
                      Close ✕
                    </button>
                  </div>
                  <div className="w-[min(86vw,340px,calc(74dvh*9/16))] aspect-[9/16] bg-[#111111] border border-white/15 rounded-md overflow-hidden shadow-2xl">
                    <video
                      ref={videoRef}
                      src={videoModalItem.videoUrl}
                      poster={videoModalItem.posterUrl}
                      controls
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};

export default WorkCarouselMobile;

"use client";

import React, { useRef, useState, useEffect } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { WorkEditorialDivider } from "@/components/shared/WorkEditorialDivider";
import { adaptedPortfolioWork } from "./workAdapter";
import { useWorkAccordion } from "./useWorkAccordion";
import { WorkAccordionDesktop } from "./WorkAccordionDesktop";
import { WorkAccordionMobile } from "./WorkAccordionMobile";

/**
 * Section 02 (`#work`): desktop 5-column expanding film exhibition and mobile
 * accordion fed by `adaptedPortfolioWork`.
 */
export const WorkSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [isDesktop, setIsDesktop] = useState<boolean>(true);

  const controller = useWorkAccordion(adaptedPortfolioWork.length);
  const {
    activeIndex,
    desiredPlayback,
    setSectionInView,
    onColumnClick,
    clearActive,
  } = controller;

  // Responsive breakpoint tracking (1024px) via matchMedia
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);

  // IntersectionObserver to suspend media and state when offscreen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setSectionInView(entry.isIntersecting);
      },
      { threshold: 0.05, rootMargin: "120px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [setSectionInView]);

  const activeItem = activeIndex !== null ? adaptedPortfolioWork[activeIndex] : null;
  const liveText = activeItem
    ? `Viewing ${activeItem.title} — ${activeItem.genre}. ${activeItem.summary}`
    : "Selected Work Exhibition. Five projects available. Hover or activate to view details.";

  return (
    <section
      ref={containerRef}
      id="work"
      aria-label="Selected Work & Films"
      className="relative w-full min-h-screen lg:h-[100svh] lg:min-h-[620px] flex flex-col justify-center items-center bg-[#F1EEE7] text-[#151515] px-3 sm:px-6 md:px-8 lg:px-10 py-8 sm:py-10 lg:py-6 xl:py-8 overflow-hidden selection:bg-[#151515] selection:text-[#F1EEE7]"
    >
      {/* Editorial Section Header: Hairlines with Breathing Label */}
      <div
        className="w-full mx-auto mb-4 sm:mb-5 lg:mb-4 shrink-0"
        style={{
          width: isDesktop ? "min(calc(100% - clamp(24px, 3.5vw, 64px) * 2 - 96px), 2200px)" : "100%",
          maxWidth: "2200px",
        }}
      >
        <WorkEditorialDivider />
      </div>

      {/* Screen Reader Live Announcement */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveText}
      </div>

      <div className="sr-only" aria-label="Project descriptions and poster images">
        <a href="/work">All Selected Work</a>
        {adaptedPortfolioWork.map((item) => (
          <article key={item.id}>
            <h3>
              <a href={`/work/${item.id}`}>{item.title}</a>
            </h3>
            <p>{item.subtitle}</p>
            <p>{item.summary}</p>
            <p>
              Format: {item.format}. Genre: {item.genre}. Role: {item.role}. Approach: {item.approach}
            </p>
            {item.problem && <p>Problem: {item.problem}</p>}
            {item.whatIDid && <p>What I Did: {item.whatIDid}</p>}
            {item.outcome && <p>Outcome: {item.outcome}</p>}
            <img src={item.posterUrl} alt={`${item.title} project poster`} />
            <video preload="metadata" poster={item.posterUrl} aria-label={`${item.title} video`}>
              <source src={item.videoUrl} type="video/mp4" />
            </video>
          </article>
        ))}
      </div>

      {/* ── EXHIBITION STAGE ────────────────────────────────────────────────── */}
      <div
        className="relative z-10 w-full mx-auto my-auto"
        style={{
          width: isDesktop ? "min(calc(100% - clamp(24px, 3.5vw, 64px) * 2 - 96px), 2200px)" : "100%",
          maxWidth: "2200px",
        }}
      >
        {isDesktop ? (
          <WorkAccordionDesktop
            items={adaptedPortfolioWork}
            controller={controller}
            shouldReduceMotion={shouldReduceMotion}
          />
        ) : (
          <WorkAccordionMobile
            items={adaptedPortfolioWork}
            activeIndex={activeIndex}
            desiredPlayback={desiredPlayback}
            onActivate={onColumnClick}
            onDeactivate={clearActive}
            shouldReduceMotion={shouldReduceMotion}
          />
        )}
      </div>
    </section>
  );
};

export { WorkSection as WorkPreview };
export default WorkSection;

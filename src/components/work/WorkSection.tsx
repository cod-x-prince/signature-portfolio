"use client";

import React, { useRef, useState, useEffect } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { WorkEditorialDivider } from "@/components/shared/WorkEditorialDivider";
import { adaptedPortfolioWork } from "./workAdapter";
import { useWorkAccordion } from "./useWorkAccordion";
import { WorkAccordionDesktop } from "./WorkAccordionDesktop";
import { WorkCarouselMobile } from "./WorkCarouselMobile";
import { FilmGrainOverlay } from "@/components/shared/FilmGrainOverlay";

/**
 * Section 02 (`#work`): desktop 5-column expanding film exhibition and mobile
 * accordion fed by `adaptedPortfolioWork`.
 */
export const WorkSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [isDesktop, setIsDesktop] = useState<boolean>(true);

  const controller = useWorkAccordion(adaptedPortfolioWork.length);
  const { activeIndex, setSectionInView } = controller;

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
    ? `Viewing ${activeItem.title} — ${activeItem.niche}. ${activeItem.summary}`
    : `Selected Work Exhibition. ${adaptedPortfolioWork.length} projects available. Hover or activate to view details.`;

  return (
    <section
      ref={containerRef}
      id="work"
      aria-label="Selected Work & Films"
      className="relative isolate w-full min-h-screen lg:h-[100svh] lg:min-h-[620px] flex flex-col justify-center items-center bg-[#FAF9F6] text-[#151515] px-3 sm:px-6 md:px-8 lg:pl-10 lg:pr-32 xl:pr-40 py-8 sm:py-10 lg:py-6 xl:py-8 overflow-hidden selection:bg-[#151515] selection:text-[#FAF9F6]"
    >
      <FilmGrainOverlay surface="light" />
      {/* Editorial Section Header: Hairlines with Breathing Label */}
      <div
        className="w-full mx-auto mb-4 sm:mb-5 lg:mb-4 shrink-0"
        style={{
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
        {adaptedPortfolioWork.map((item) => (
          <article key={item.id}>
            <h3>{item.title}</h3>
            <p>{item.subtitle}</p>
            <p>{item.summary}</p>
            <p>
              Platform: {item.platform}. Niche: {item.niche}. What I Did: {item.whatIDid}. Result: {item.result}.
            </p>
            {item.problem && <p>Problem: {item.problem}</p>}
            {item.outcome && <p>Outcome: {item.outcome}</p>}
            <img src={item.posterUrl} alt={`${item.title} project poster`} loading="lazy" decoding="async" />
            <a href={item.videoUrl}>Watch {item.title} video</a>
          </article>
        ))}
      </div>

      {/* ── EXHIBITION STAGE ────────────────────────────────────────────────── */}
      <div
        className="relative z-10 w-full mx-auto my-auto"
        style={{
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
          <WorkCarouselMobile items={adaptedPortfolioWork} />
        )}
      </div>
    </section>
  );
};

export { WorkSection as WorkPreview };
export default WorkSection;

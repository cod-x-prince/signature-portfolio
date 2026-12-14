"use client";

import React, { Suspense, lazy, useState, useCallback, useRef, useEffect } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useIsClient } from '@/hooks/useIsClient';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { isDocumentScrollLocked, normalizeWheelDeltaY } from '@/lib/scroll-utils';
import { clientProofProfiles } from '@/content/results';
import { WorkEditorialDivider } from '@/components/shared/WorkEditorialDivider';
import { ProofClientCard } from './ProofClientCard';
import { FilmGrainOverlay } from '@/components/shared/FilmGrainOverlay';

const IPhoneShowcase3D = lazy(() =>
  import('./IPhoneShowcase3D').then((m) => ({ default: m.IPhoneShowcase3D }))
);

const iPhoneLoadingFallback = (
  <div
    aria-live="polite"
    className="w-full h-full flex items-end justify-start pl-6 sm:pl-10 pb-12 pointer-events-none"
  >
    <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-[#18181c]/90 border border-white/10">
      <span className="w-2 h-2 rounded-full bg-[#FF8B4D] animate-pulse" />
      <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#F1EEE7]/70">
        Loading 3D iPhone Model…
      </span>
    </div>
  </div>
);

const STEP_WHEEL_THRESHOLD_PX = 140;
const STEP_TOUCH_THRESHOLD_PX = 80;
const STEP_GESTURE_DECAY_MS = 260;
const STEP_COOLDOWN_MS = 1150;
const ENTRY_COOLDOWN_MS = 750;
const STEP_DURATION_SEC = 1.25;

/**
 * Verified client proof stage (`#how-i-work` / legacy `#method`) combining
 * discrete scroll-synchronized proof readouts with an interactive 3D iPhone stage.
 */
export const VerifiedProofSection: React.FC = () => {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const { scrollTo } = useSmoothScroll();
  const isMounted = useIsClient();
  const [isDesktop, setIsDesktop] = useState<boolean>(true);
  const isDesktopRef = useRef<boolean>(true);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isSectionInView, setIsSectionInView] = useState<boolean>(false);
  const activeIndexRef = useRef<number>(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const pinnedStageRef = useRef<HTMLDivElement | null>(null);
  const lastUserInteractionAtRef = useRef<number>(0);
  const scrollProgressRef = useRef<number>(0);
  const manualLockUntilRef = useRef<number>(0);
  const cooldownUntilRef = useRef<number>(0);
  const wheelAccumRef = useRef<number>(0);
  const wheelDecayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasAboveRunwayRef = useRef<boolean>(true);
  const wasBelowRunwayRef = useRef<boolean>(false);
  const touchStartYRef = useRef<number | null>(null);
  const touchHandledRef = useRef<boolean>(false);
  const mobileSwipeRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(min-width: 1024px)');
    const update = () => {
      setIsDesktop(mql.matches);
      isDesktopRef.current = mql.matches;
    };
    update();
    mql.addEventListener('change', update);
    return () => mql.removeEventListener('change', update);
  }, []);

  const effectiveReduceMotion = isMounted && shouldReduceMotion;
  const effectiveReduceMotionRef = useRef<boolean>(false);

  const snapToPage = useCallback(
    (index: number, durationSec = STEP_DURATION_SEC) => {
      const count = clientProofProfiles.length;
      const safeIdx = Math.min(count - 1, Math.max(0, index));
      const targetProgress = count > 1 ? safeIdx / (count - 1) : 0;

      activeIndexRef.current = safeIdx;
      wasAboveRunwayRef.current = false;
      wasBelowRunwayRef.current = false;
      setActiveIndex(safeIdx);

      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      manualLockUntilRef.current = now + Math.max(450, Math.round(durationSec * 1000) + 80);

      if (isDesktopRef.current && runwayRef.current && pinnedStageRef.current && typeof window !== 'undefined') {
        const rect = runwayRef.current.getBoundingClientRect();
        const stageH = pinnedStageRef.current.offsetHeight || window.innerHeight;
        const runwayTop = window.scrollY + rect.top;
        const scrollableSpan = Math.max(0, rect.height - stageH);
        if (scrollableSpan > 40) {
          if (effectiveReduceMotion) {
            scrollProgressRef.current = targetProgress;
          }
          scrollTo(runwayTop + targetProgress * scrollableSpan, {
            immediate: effectiveReduceMotion,
            duration: effectiveReduceMotion ? 0 : durationSec,
          });
          return;
        }
      }

      scrollProgressRef.current = targetProgress;
    },
    [effectiveReduceMotion, scrollTo]
  );

  const snapToPageRef = useRef(snapToPage);

  useEffect(() => {
    effectiveReduceMotionRef.current = effectiveReduceMotion;
    snapToPageRef.current = snapToPage;
  }, [effectiveReduceMotion, snapToPage]);

  // Discrete 1-scroll-per-page bidirectional paging controller + scrollbar/native scroll sync
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const profileCount = clientProofProfiles.length;

    const resetWheelGesture = () => {
      wheelAccumRef.current = 0;
      if (wheelDecayTimerRef.current) {
        clearTimeout(wheelDecayTimerRef.current);
        wheelDecayTimerRef.current = null;
      }
    };

    const syncScrollProgress = () => {
      const runway = runwayRef.current;
      const stage = pinnedStageRef.current;
      if (!runway || !stage || !isDesktopRef.current) return;

      const rect = runway.getBoundingClientRect();
      const stageH = stage.offsetHeight || window.innerHeight;
      const travel = Math.max(1, rect.height - stageH);

      const isAbove = rect.top > 8;
      const isBelow = rect.bottom < stageH - 8;
      const isPinned = !isAbove && !isBelow;

      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const rawScrolled = -rect.top;

      // Entry guard: when entering from above or below with residual wheel inertia,
      // apply a brief cooldown and clear accumulated step delta without forcing a snap-back.
      if (isPinned && now >= manualLockUntilRef.current) {
        if (wasAboveRunwayRef.current || wasBelowRunwayRef.current) {
          wasAboveRunwayRef.current = false;
          wasBelowRunwayRef.current = false;
          cooldownUntilRef.current = now + ENTRY_COOLDOWN_MS;
          resetWheelGesture();
        }
      }

      wasAboveRunwayRef.current = isAbove;
      wasBelowRunwayRef.current = isBelow;

      if (profileCount <= 1) return;
      const clamped = Math.min(1, Math.max(0, rawScrolled / travel));
      // Keep iPhone feed progress locked to SmoothScrollProvider's easeInOutQuart scroll curve
      scrollProgressRef.current = clamped;

      if (now < manualLockUntilRef.current) {
        return;
      }

      const mappedIdx = Math.min(
        profileCount - 1,
        Math.max(0, Math.round(clamped * (profileCount - 1)))
      );
      activeIndexRef.current = mappedIdx;
      setActiveIndex((prev) => (prev === mappedIdx ? prev : mappedIdx));
    };

    const handleWheelCapture = (e: WheelEvent) => {
      if (!isDesktopRef.current || effectiveReduceMotionRef.current) return;
      if (e.ctrlKey || e.metaKey) return;
      if (e.deltaY === 0 && e.deltaX !== 0) return;
      if (isDocumentScrollLocked()) return;

      const runway = runwayRef.current;
      const stage = pinnedStageRef.current;
      if (!runway || !stage) return;

      const rect = runway.getBoundingClientRect();
      const stageH = stage.offsetHeight || window.innerHeight;
      const isPinnedInZone = rect.top <= 48 && rect.bottom >= stageH - 48;
      if (!isPinnedInZone) {
        resetWheelGesture();
        return;
      }

      const delta = normalizeWheelDeltaY(e);
      if (delta === 0) return;

      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const currentIdx = activeIndexRef.current;
      const maxIdx = profileCount - 1;

      // Boundary release: at Page 1 scrolling up or Page 3 scrolling down, absorb remaining step inertia
      // during cooldown, then release wheel control back to SmoothScrollProvider for normal page exit.
      if ((delta > 0 && currentIdx >= maxIdx) || (delta < 0 && currentIdx <= 0)) {
        if (now < cooldownUntilRef.current) {
          if (e.cancelable) e.preventDefault();
          e.stopPropagation();
        } else {
          resetWheelGesture();
        }
        return;
      }

      if (e.cancelable) e.preventDefault();
      e.stopPropagation();

      if (now < cooldownUntilRef.current) {
        wheelAccumRef.current = 0;
        return;
      }

      if ((delta > 0 && wheelAccumRef.current < 0) || (delta < 0 && wheelAccumRef.current > 0)) {
        wheelAccumRef.current = 0;
      }

      wheelAccumRef.current += delta;

      if (wheelDecayTimerRef.current) clearTimeout(wheelDecayTimerRef.current);
      wheelDecayTimerRef.current = setTimeout(() => {
        wheelAccumRef.current = 0;
        wheelDecayTimerRef.current = null;
      }, STEP_GESTURE_DECAY_MS);

      if (wheelAccumRef.current >= STEP_WHEEL_THRESHOLD_PX) {
        resetWheelGesture();
        cooldownUntilRef.current = now + STEP_COOLDOWN_MS;
        snapToPageRef.current(currentIdx + 1, STEP_DURATION_SEC);
      } else if (wheelAccumRef.current <= -STEP_WHEEL_THRESHOLD_PX) {
        resetWheelGesture();
        cooldownUntilRef.current = now + STEP_COOLDOWN_MS;
        snapToPageRef.current(currentIdx - 1, STEP_DURATION_SEC);
      }
    };

    const handleTouchStartCapture = (e: TouchEvent) => {
      if (!isDesktopRef.current || e.touches.length !== 1) return;
      touchStartYRef.current = e.touches[0].clientY;
      touchHandledRef.current = false;
    };

    const handleTouchMoveCapture = (e: TouchEvent) => {
      if (!isDesktopRef.current || effectiveReduceMotionRef.current) return;
      if (touchStartYRef.current === null || touchHandledRef.current || e.touches.length !== 1) return;
      if (isDocumentScrollLocked()) return;

      const runway = runwayRef.current;
      const stage = pinnedStageRef.current;
      if (!runway || !stage) return;

      const rect = runway.getBoundingClientRect();
      const stageH = stage.offsetHeight || window.innerHeight;
      if (!(rect.top <= 48 && rect.bottom >= stageH - 48)) return;

      const swipeDeltaY = touchStartYRef.current - e.touches[0].clientY; // positive = swipe up (scroll down)
      const currentIdx = activeIndexRef.current;
      const maxIdx = profileCount - 1;

      if ((swipeDeltaY > 0 && currentIdx >= maxIdx) || (swipeDeltaY < 0 && currentIdx <= 0)) {
        return;
      }

      if (e.cancelable) e.preventDefault();
      e.stopPropagation();

      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now < cooldownUntilRef.current) return;

      if (swipeDeltaY >= STEP_TOUCH_THRESHOLD_PX) {
        touchHandledRef.current = true;
        cooldownUntilRef.current = now + STEP_COOLDOWN_MS;
        snapToPageRef.current(currentIdx + 1, STEP_DURATION_SEC);
      } else if (swipeDeltaY <= -STEP_TOUCH_THRESHOLD_PX) {
        touchHandledRef.current = true;
        cooldownUntilRef.current = now + STEP_COOLDOWN_MS;
        snapToPageRef.current(currentIdx - 1, STEP_DURATION_SEC);
      }
    };

    const handleTouchEndCapture = () => {
      touchStartYRef.current = null;
      touchHandledRef.current = false;
    };

    syncScrollProgress();
    window.addEventListener('scroll', syncScrollProgress, { passive: true });
    window.addEventListener('resize', syncScrollProgress, { passive: true });
    window.addEventListener('wheel', handleWheelCapture, { passive: false, capture: true });
    window.addEventListener('touchstart', handleTouchStartCapture, { passive: true, capture: true });
    window.addEventListener('touchmove', handleTouchMoveCapture, { passive: false, capture: true });
    window.addEventListener('touchend', handleTouchEndCapture, { passive: true, capture: true });
    window.addEventListener('touchcancel', handleTouchEndCapture, { passive: true, capture: true });

    return () => {
      resetWheelGesture();
      window.removeEventListener('scroll', syncScrollProgress);
      window.removeEventListener('resize', syncScrollProgress);
      window.removeEventListener('wheel', handleWheelCapture, { capture: true });
      window.removeEventListener('touchstart', handleTouchStartCapture, { capture: true });
      window.removeEventListener('touchmove', handleTouchMoveCapture, { capture: true });
      window.removeEventListener('touchend', handleTouchEndCapture, { capture: true });
      window.removeEventListener('touchcancel', handleTouchEndCapture, { capture: true });
    };
  }, []);

  const handleSelectProfile = useCallback(
    (index: number) => {
      lastUserInteractionAtRef.current = Date.now();
      snapToPage(index, STEP_DURATION_SEC);
    },
    [snapToPage]
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        setIsSectionInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Mobile auto-advance every 8s while visible so visitors discover all client profiles automatically
  useEffect(() => {
    if (isDesktop || !isSectionInView) return undefined;

    const intervalId = window.setInterval(() => {
      if (Date.now() - lastUserInteractionAtRef.current < 8000) return;
      const nextIdx = (activeIndexRef.current + 1) % clientProofProfiles.length;
      snapToPageRef.current(nextIdx, STEP_DURATION_SEC);
    }, 8000);

    return () => window.clearInterval(intervalId);
  }, [isDesktop, isSectionInView]);

  const containerWidth = isDesktop
    ? 'min(calc(100% - clamp(24px, 3.5vw, 64px) * 2 - 96px), 2200px)'
    : '100%';

  return (
    <section
      ref={sectionRef}
      id="how-i-work"
      aria-label="03 HOW I WORK — Verified Client Results & Craft"
      className="relative w-full bg-[#09090C] text-[#FAF9F6] pt-0 pb-0 selection:bg-[#FAF9F6] selection:text-[#09090C]"
    >
      {/* Anchor alias to support legacy #method URLs */}
      <div id="method" className="absolute top-0 left-0 pointer-events-none" />

      {/* Semantic proof list for crawlers and screen readers */}
      <div className="sr-only" aria-label="Verified client proof case studies">
        {clientProofProfiles.map((profile) => (
          <article key={profile.id}>
            <h3>{profile.clientName} ({profile.handle})</h3>
            <p>{profile.category} — {profile.primaryStat}</p>
            <p>{profile.summary}</p>
            <img src={profile.imageUrl} alt={`${profile.clientName} verified proof`} />
            <a href={profile.reelUrl}>Watch {profile.clientName} Reel on Instagram</a>
          </article>
        ))}
      </div>

      {/* ── DESKTOP SCROLL-LINKED RUNWAY / MOBILE NATURAL FLOW ── */}
      <div
        ref={runwayRef}
        data-snap-runway="true"
        className="relative w-full lg:min-h-[250vh]"
      >
        <div
          ref={pinnedStageRef}
          data-testid="proof-iphone-showcase"
          className="relative isolate lg:sticky lg:top-0 lg:h-[100svh] lg:min-h-[620px] w-full flex flex-col items-stretch overflow-hidden"
          style={{
            position: isMounted && isDesktop ? 'sticky' : undefined,
            top: isMounted && isDesktop ? 0 : undefined,
          }}
        >
          <FilmGrainOverlay surface="dark" />
          {/* Editorial Top Hairline framed inside the 100svh stage so the entire Proof section sits within one viewport */}
          <div className="w-full shrink-0 pt-5 sm:pt-6 lg:pt-7 pb-2 sm:pb-3 px-3 sm:px-6 md:px-8 lg:px-10 overflow-x-clip">
            <div
              className="w-full mx-auto"
              style={{ width: containerWidth, maxWidth: '2200px' }}
            >
              <WorkEditorialDivider
                surface="dark"
                label="Verified Proof"
                ariaLabel="Proof: Verified Client Instagram Profiles & Stats"
              />
            </div>
          </div>

          <div className="w-full flex-1 min-h-0 max-w-[2200px] mx-auto px-3 sm:px-6 md:px-8 lg:pl-6 xl:pl-12 lg:pr-28 xl:pr-44 pb-16 lg:pb-0">
            <div className="w-full h-full grid grid-cols-1 lg:grid-cols-12 items-stretch gap-3 lg:gap-10">
              {/* LEFT / TOP ZONE: 3D iPhone Showcase (swipe left/right on mobile to switch clients) */}
              <div
                onTouchStart={(e) => {
                  if (isDesktop || e.touches.length !== 1) return;
                  mobileSwipeRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
                }}
                onTouchEnd={(e) => {
                  if (isDesktop || !mobileSwipeRef.current || e.changedTouches.length === 0) return;
                  const start = mobileSwipeRef.current;
                  mobileSwipeRef.current = null;
                  const dx = e.changedTouches[0].clientX - start.x;
                  const dy = e.changedTouches[0].clientY - start.y;
                  if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                    const count = clientProofProfiles.length;
                    const nextIdx = dx < 0 ? (activeIndex + 1) % count : (activeIndex - 1 + count) % count;
                    handleSelectProfile(nextIdx);
                  }
                }}
                className="lg:col-span-6 relative h-[390px] sm:h-[490px] lg:h-full min-h-[360px] flex items-end justify-start overflow-hidden touch-pan-y"
              >
                {isMounted ? (
                  <Suspense fallback={iPhoneLoadingFallback}>
                    <IPhoneShowcase3D
                      profiles={clientProofProfiles}
                      activeIndex={activeIndex}
                      scrollProgressRef={scrollProgressRef}
                      isDesktop={isDesktop}
                      reduceMotion={effectiveReduceMotion}
                      onSelectProfile={handleSelectProfile}
                    />
                  </Suspense>
                ) : (
                  iPhoneLoadingFallback
                )}
              </div>

              {/* MOBILE CLIENT SWITCHER BAR (< 1024px ONLY) */}
              <div className="flex lg:hidden items-center justify-center gap-3 pt-2 border-t border-white/10">
                <button
                  type="button"
                  aria-label="Previous client result"
                  onClick={() =>
                    handleSelectProfile((activeIndex - 1 + clientProofProfiles.length) % clientProofProfiles.length)
                  }
                  className="w-8 h-8 rounded-full border border-white/15 bg-white/5 text-[#F1EEE7] flex items-center justify-center font-mono text-xs hover:bg-white/15 cursor-pointer"
                >
                  ←
                </button>
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#F1EEE7]/55 tabular-nums">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(clientProofProfiles.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  aria-label="Next client result"
                  onClick={() => handleSelectProfile((activeIndex + 1) % clientProofProfiles.length)}
                  className="w-8 h-8 rounded-full border border-white/15 bg-white/5 text-[#F1EEE7] flex items-center justify-center font-mono text-xs hover:bg-white/15 cursor-pointer"
                >
                  →
                </button>
              </div>

              {/* RIGHT / BOTTOM ZONE: Synchronized Active Proof Readout */}
              <div className="lg:col-span-6 flex flex-col justify-center py-3 sm:py-6 lg:py-8 min-w-0">
                <div className="relative w-full lg:h-full lg:min-h-[400px] flex flex-col justify-center overflow-hidden">
                  <ProofClientCard
                    profile={clientProofProfiles[activeIndex] ?? clientProofProfiles[0]}
                    index={activeIndex}
                    activeIndex={activeIndex}
                    isDesktop={isDesktop}
                    reduceMotion={effectiveReduceMotion}
                    stepDurationSec={STEP_DURATION_SEC}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VerifiedProofSection;

"use client";

import React, { createContext, useContext, useCallback, useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { normalizeWheelDeltaY, isDocumentScrollLocked } from '@/lib/scroll-utils';

interface ScrollToOptions {
  offset?: number;
  duration?: number;
  immediate?: boolean;
  lock?: boolean;
  onComplete?: () => void;
}

interface SmoothScrollContextValue {
  scrollTo: (target: string | number | HTMLElement, options?: ScrollToOptions) => void;
  stop: () => void;
  start: () => void;
  resize: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
  resize: () => {},
});

/** Hook returning imperative `scrollTo`, `stop`, `start`, and `resize` helpers. */
export const useSmoothScroll = () => useContext(SmoothScrollContext);

interface SmoothScrollProviderProps {
  children: React.ReactNode;
}

// Weighted luxury inertia tuning:
// Lower DAMPING_RATE produces a silk-like deceleration curve calibrated via exp(-dt * rate).
const WHEEL_MULTIPLIER = 0.86;
const DAMPING_RATE = 5.4;
const SETTLE_THRESHOLD_PX = 0.35;
const DEFAULT_SCROLL_DURATION_SEC = 1.35;

// Subtle rest-only full-section alignment (desktop >= 1024px)
const DESKTOP_MIN_WIDTH = 1024;
const REST_IDLE_MS = 500;
const MAGNET_THRESHOLD_RATIO = 0.02; // Only engage within <= 2% viewport height of full view
const MAGNET_MIN_OFFSET_PX = 1.5;
const SPRING_STIFFNESS = 95;
const SPRING_DAMPING = 14.2; // Gentle low-stiffness settle with minimal soft cushion

interface ProgrammaticScroll {
  startY: number;
  endY: number;
  elapsed: number;
  duration: number;
  onComplete?: () => void;
}

interface SpringScroll {
  endY: number;
  velocity: number;
}

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function normalizeWheelDelta(e: WheelEvent): number {
  return normalizeWheelDeltaY(e, WHEEL_MULTIPLIER);
}

function isScrollLocked(): boolean {
  return isDocumentScrollLocked();
}

function hasNestedScrollableContainer(target: EventTarget | null, deltaY: number): boolean {
  if (!(target instanceof HTMLElement)) return false;
  let el: HTMLElement | null = target;

  while (el && el !== document.body && el !== document.documentElement) {
    if (el.dataset.scrollPrevent !== undefined || el.id === 'hello-identity-scroll-container') {
      return true;
    }
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 2) {
      const canScrollDown = deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1;
      const canScrollUp = deltaY < 0 && el.scrollTop > 1;
      if (canScrollDown || canScrollUp) {
        return true;
      }
    }
    el = el.parentElement;
  }

  return false;
}

function getMaxScrollY(): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0;
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function getSnapLandmarks(): number[] {
  if (typeof window === 'undefined' || typeof document === 'undefined') return [];
  const maxY = getMaxScrollY();
  if (maxY <= 0) return [0];

  const raw: number[] = [0];

  const workEl = document.getElementById('work');
  if (workEl) {
    raw.push(Math.round(workEl.getBoundingClientRect().top + window.scrollY));
  }

  const runwayEl = document.querySelector('[data-snap-runway="true"]') as HTMLElement | null;
  const stageEl = document.querySelector('[data-testid="proof-iphone-showcase"]') as HTMLElement | null;
  if (runwayEl && stageEl) {
    const runwayTop = Math.round(runwayEl.getBoundingClientRect().top + window.scrollY);
    const stageH = stageEl.offsetHeight || window.innerHeight;
    const travel = Math.max(0, runwayEl.offsetHeight - stageH);
    raw.push(runwayTop);
    if (travel > 80) {
      raw.push(Math.round(runwayTop + travel * 0.5));
      raw.push(Math.round(runwayTop + travel));
    }
  } else {
    const howEl = document.getElementById('how-i-work');
    if (howEl) {
      raw.push(Math.round(howEl.getBoundingClientRect().top + window.scrollY));
    }
  }

  raw.push(maxY);

  const sorted = raw
    .map((y) => Math.max(0, Math.min(maxY, y)))
    .sort((a, b) => a - b);

  const deduped: number[] = [];
  for (const y of sorted) {
    if (deduped.length === 0 || y - deduped[deduped.length - 1] >= 40) {
      deduped.push(y);
    } else if (y === maxY) {
      deduped[deduped.length - 1] = maxY;
    }
  }
  return deduped;
}

function findMicroAlignLandmark(
  currentY: number,
  landmarks: number[],
  maxOffsetPx: number
): number | null {
  if (landmarks.length === 0 || maxOffsetPx <= MAGNET_MIN_OFFSET_PX) return null;

  let nearest: number | null = null;
  let nearestDist = Infinity;

  for (const lm of landmarks) {
    const dist = Math.abs(currentY - lm);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearest = lm;
    }
  }

  if (
    nearest !== null &&
    nearestDist > MAGNET_MIN_OFFSET_PX &&
    nearestDist <= maxOffsetPx
  ) {
    return nearest;
  }

  return null;
}

export const SmoothScrollProvider: React.FC<SmoothScrollProviderProps> = ({ children }) => {
  const prefersReducedParam = useReducedMotion();

  const currentYRef = useRef<number>(0);
  const targetYRef = useRef<number>(0);
  const lastAppliedYRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const isStoppedRef = useRef<boolean>(false);
  const isReduceMotionRef = useRef<boolean>(false);
  const programmaticRef = useRef<ProgrammaticScroll | null>(null);
  const springRef = useRef<SpringScroll | null>(null);

  // Rest-only micro-alignment scheduling refs
  const restAlignTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onInertiaSettledRef = useRef<() => void>(() => {});

  const clearTimers = useCallback(() => {
    if (restAlignTimerRef.current) {
      clearTimeout(restAlignTimerRef.current);
      restAlignTimerRef.current = null;
    }
  }, []);

  const cancelLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    lastTimeRef.current = 0;
  }, []);

  const stepRef = useRef<(now: number) => void>(() => {});

  const step = useCallback(
    (now: number) => {
      rafIdRef.current = null;

      if (isStoppedRef.current || isScrollLocked() || isReduceMotionRef.current) {
        lastTimeRef.current = 0;
        return;
      }

      const dt = lastTimeRef.current
        ? Math.min(0.05, Math.max(0.001, (now - lastTimeRef.current) / 1000))
        : 1 / 60;
      lastTimeRef.current = now;

      const maxY = getMaxScrollY();
      targetYRef.current = Math.max(0, Math.min(maxY, targetYRef.current));

      let nextY = currentYRef.current;

      // 1. Programmatic easeInOutQuart scroll (navigation links, Proof paging, sheet reset)
      if (programmaticRef.current) {
        const anim = programmaticRef.current;
        anim.elapsed += dt;
        const progress = anim.duration > 0 ? Math.min(1, anim.elapsed / anim.duration) : 1;
        const eased = easeInOutQuart(progress);
        nextY = anim.startY + (anim.endY - anim.startY) * eased;
        currentYRef.current = nextY;
        targetYRef.current = nextY;
        lastAppliedYRef.current = nextY;
        window.scrollTo(0, nextY);

        if (progress >= 1) {
          const done = anim.onComplete;
          programmaticRef.current = null;
          currentYRef.current = anim.endY;
          targetYRef.current = anim.endY;
          lastAppliedYRef.current = anim.endY;
          window.scrollTo(0, anim.endY);
          lastTimeRef.current = 0;
          done?.();
          return;
        }

        rafIdRef.current = requestAnimationFrame((t) => stepRef.current(t));
        return;
      }

      // 2. Gentle underdamped spring micro-align when resting near a full-section landmark
      if (springRef.current) {
        const sp = springRef.current;
        sp.endY = Math.max(0, Math.min(maxY, sp.endY));

        const subSteps = 4;
        const subDt = dt / subSteps;
        let y = currentYRef.current;
        let v = sp.velocity;

        for (let i = 0; i < subSteps; i += 1) {
          const force = (sp.endY - y) * SPRING_STIFFNESS;
          const dampingForce = -v * SPRING_DAMPING;
          const accel = force + dampingForce;
          v += accel * subDt;
          y += v * subDt;
        }

        sp.velocity = v;
        const clampedY = Math.max(0, Math.min(maxY, y));

        if (Math.abs(sp.endY - y) < 0.25 && Math.abs(v) < 2.5) {
          springRef.current = null;
          currentYRef.current = sp.endY;
          targetYRef.current = sp.endY;
          lastAppliedYRef.current = sp.endY;
          window.scrollTo(0, sp.endY);
          lastTimeRef.current = 0;
          return;
        }

        currentYRef.current = clampedY;
        targetYRef.current = clampedY;
        lastAppliedYRef.current = clampedY;
        window.scrollTo(0, clampedY);

        rafIdRef.current = requestAnimationFrame((t) => stepRef.current(t));
        return;
      }

      // 3. Normal luxury exponential wheel inertia
      const diff = targetYRef.current - currentYRef.current;
      if (Math.abs(diff) <= SETTLE_THRESHOLD_PX) {
        nextY = targetYRef.current;
        currentYRef.current = nextY;
        lastAppliedYRef.current = nextY;
        window.scrollTo(0, nextY);
        lastTimeRef.current = 0;
        onInertiaSettledRef.current();
        return;
      }

      const alpha = 1 - Math.exp(-dt * DAMPING_RATE);
      nextY = currentYRef.current + diff * alpha;
      currentYRef.current = nextY;
      lastAppliedYRef.current = nextY;
      window.scrollTo(0, nextY);

      rafIdRef.current = requestAnimationFrame((t) => stepRef.current(t));
    },
    []
  );

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  const wakeLoop = useCallback(() => {
    if (rafIdRef.current === null && !isStoppedRef.current && !isReduceMotionRef.current) {
      lastTimeRef.current = 0;
      rafIdRef.current = requestAnimationFrame(step);
    }
  }, [step]);

  const engageMicroAlign = useCallback(
    (destY: number) => {
      if (
        typeof window === 'undefined' ||
        isStoppedRef.current ||
        isScrollLocked() ||
        isReduceMotionRef.current ||
        window.innerWidth < DESKTOP_MIN_WIDTH
      ) {
        return;
      }
      if (programmaticRef.current) return;

      const maxY = getMaxScrollY();
      const clampedDest = Math.max(0, Math.min(maxY, destY));
      const curY = rafIdRef.current !== null ? currentYRef.current : window.scrollY;

      if (Math.abs(clampedDest - curY) <= MAGNET_MIN_OFFSET_PX) {
        return;
      }

      currentYRef.current = curY;
      targetYRef.current = clampedDest;
      springRef.current = {
        endY: clampedDest,
        velocity: 0,
      };
      wakeLoop();
    },
    [wakeLoop]
  );

  // Synchronize explicit reduced-motion policy + attach wheel / external scroll listeners
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reduced = Boolean(prefersReducedParam);
    isReduceMotionRef.current = reduced;
    if (reduced) {
      programmaticRef.current = null;
      springRef.current = null;
      clearTimers();
      cancelLoop();
    }

    currentYRef.current = window.scrollY;
    targetYRef.current = window.scrollY;
    lastAppliedYRef.current = window.scrollY;

    const scheduleRestAlignCheck = (delayMs = REST_IDLE_MS) => {
      if (restAlignTimerRef.current) {
        clearTimeout(restAlignTimerRef.current);
      }
      if (window.innerWidth < DESKTOP_MIN_WIDTH) return;

      restAlignTimerRef.current = setTimeout(() => {
        restAlignTimerRef.current = null;

        if (
          isReduceMotionRef.current ||
          isStoppedRef.current ||
          isScrollLocked() ||
          window.innerWidth < DESKTOP_MIN_WIDTH ||
          programmaticRef.current ||
          springRef.current ||
          rafIdRef.current !== null
        ) {
          return;
        }

        const curY = window.scrollY;
        const maxMagnetPx = Math.round(window.innerHeight * MAGNET_THRESHOLD_RATIO);
        const landmarks = getSnapLandmarks();
        const targetLandmark = findMicroAlignLandmark(curY, landmarks, maxMagnetPx);

        if (targetLandmark !== null) {
          engageMicroAlign(targetLandmark);
        }
      }, delayMs);
    };

    onInertiaSettledRef.current = () => {
      scheduleRestAlignCheck(REST_IDLE_MS);
    };

    const handleWheel = (e: WheelEvent) => {
      if (isReduceMotionRef.current || isStoppedRef.current || isScrollLocked()) return;
      if (e.ctrlKey || e.metaKey) return;
      if (e.deltaY === 0 && e.deltaX !== 0) return;

      const delta = normalizeWheelDelta(e);
      if (delta === 0) return;
      if (hasNestedScrollableContainer(e.target, delta)) return;

      if (e.cancelable) {
        e.preventDefault();
      }

      clearTimers();

      // Cancel programmatic tween smoothly if user wheels mid-glide
      if (programmaticRef.current) {
        programmaticRef.current = null;
        targetYRef.current = currentYRef.current;
      }

      // Immediately cancel any active rest micro-alignment spring with zero resistance
      if (springRef.current) {
        springRef.current = null;
        targetYRef.current = currentYRef.current;
      }

      // If no active animation was running, re-anchor from true scrollY
      if (rafIdRef.current === null) {
        currentYRef.current = window.scrollY;
        targetYRef.current = window.scrollY;
      }

      const maxY = getMaxScrollY();
      targetYRef.current = Math.max(0, Math.min(maxY, targetYRef.current + delta));
      wakeLoop();
    };

    const handleNativeScroll = () => {
      // Detect external scrollbar drags, keyboard page-down, or native touch fling
      if (Math.abs(window.scrollY - lastAppliedYRef.current) > 4) {
        programmaticRef.current = null;
        springRef.current = null;
        clearTimers();
        currentYRef.current = window.scrollY;
        targetYRef.current = window.scrollY;
        lastAppliedYRef.current = window.scrollY;
        cancelLoop();
        scheduleRestAlignCheck(REST_IDLE_MS);
      }
    };

    const handleResize = () => {
      const maxY = getMaxScrollY();
      targetYRef.current = Math.max(0, Math.min(maxY, targetYRef.current));
      currentYRef.current = Math.max(0, Math.min(maxY, currentYRef.current));
      clearTimers();
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('scroll', handleNativeScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('scroll', handleNativeScroll);
      window.removeEventListener('resize', handleResize);
      onInertiaSettledRef.current = () => {};
      clearTimers();
      cancelLoop();
    };
  }, [prefersReducedParam, wakeLoop, cancelLoop, clearTimers, engageMicroAlign]);

  const scrollTo = useCallback(
    (target: string | number | HTMLElement, options?: ScrollToOptions) => {
      if (typeof window === 'undefined') return;

      let rawTop: number | null = null;
      if (typeof target === 'number') {
        rawTop = target;
      } else {
        const el =
          typeof target === 'string'
            ? (document.querySelector(target) as HTMLElement | null)
            : target instanceof HTMLElement
            ? target
            : null;
        if (el) {
          rawTop = el.getBoundingClientRect().top + window.scrollY;
        }
      }

      if (rawTop === null) {
        options?.onComplete?.();
        return;
      }

      const maxY = getMaxScrollY();
      const destY = Math.max(0, Math.min(maxY, rawTop + (options?.offset ?? 0)));

      springRef.current = null;
      clearTimers();

      if (options?.immediate || isReduceMotionRef.current) {
        programmaticRef.current = null;
        cancelLoop();
        window.scrollTo({ top: destY, behavior: 'auto' });
        currentYRef.current = destY;
        targetYRef.current = destY;
        lastAppliedYRef.current = destY;
        options?.onComplete?.();
        return;
      }

      currentYRef.current = window.scrollY;
      targetYRef.current = destY;
      programmaticRef.current = {
        startY: window.scrollY,
        endY: destY,
        elapsed: 0,
        duration: options?.duration ?? DEFAULT_SCROLL_DURATION_SEC,
        onComplete: options?.onComplete,
      };
      wakeLoop();
    },
    [wakeLoop, cancelLoop, clearTimers]
  );

  const stop = useCallback(() => {
    isStoppedRef.current = true;
    programmaticRef.current = null;
    springRef.current = null;
    clearTimers();
    cancelLoop();
  }, [cancelLoop, clearTimers]);

  const start = useCallback(() => {
    if (typeof window !== 'undefined') {
      currentYRef.current = window.scrollY;
      targetYRef.current = window.scrollY;
      lastAppliedYRef.current = window.scrollY;
    }
    isStoppedRef.current = false;
  }, []);

  const resize = useCallback(() => {
    if (typeof window === 'undefined') return;
    const maxY = getMaxScrollY();
    targetYRef.current = Math.max(0, Math.min(maxY, targetYRef.current));
    currentYRef.current = Math.max(0, Math.min(maxY, currentYRef.current));
  }, []);

  const value: SmoothScrollContextValue = {
    scrollTo,
    stop,
    start,
    resize,
  };

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
};

export default SmoothScrollProvider;

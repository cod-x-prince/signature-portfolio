"use client";

import React, { createContext, useContext, useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import {
  SECTION_IDS,
  getSectionTargetY,
  getActiveSectionIndex,
} from '@/components/navigation/sectionRegistry';
import {
  getScrollOwner,
  onScrollOwnerChange,
  isInteractiveDragActive,
  ScrollOwner,
} from '@/components/navigation/scrollOwnership';
import { getSubSectionInterceptor } from '@/components/sections/method/MethodStateController';
import type {
  NavigationPhase,
  NavigationDirection,
  SectionNavigationState,
  SectionNavigationContextValue,
} from './types';

const BASE_DURATION_MS = 800;
const VELOCITY_REFERENCE = 750; // Reference px/s for normalization
const LERP_VELOCITY = 0.25;

const SectionNavigationContext = createContext<SectionNavigationContextValue>({
  phase: 'REST',
  direction: null,
  intentDistance: 0,
  commitThreshold: 100,
  normalizedVelocity: 0,
  smoothedVelocity: 0,
  currentSectionIndex: 0,
  targetSectionIndex: null,
  transitionId: 1,
  navigateToSection: () => {},
  triggerCommit: () => {},
  cancelIntent: () => {},
});

export const useSectionNavigation = () => useContext(SectionNavigationContext);
export const useSectionTransition = useSectionNavigation; // Backward compatibility alias

interface SectionNavigationProviderProps {
  children: React.ReactNode;
}

export const SectionTransitionProvider: React.FC<SectionNavigationProviderProps> = ({ children }) => {
  const shouldReduceMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();

  const [state, setState] = useState<SectionNavigationState>({
    phase: 'REST',
    direction: null,
    intentDistance: 0,
    commitThreshold: 100,
    normalizedVelocity: 0,
    smoothedVelocity: 0,
    currentSectionIndex: 0,
    targetSectionIndex: null,
    transitionId: 1,
  });

  // Synchronous refs for 60fps event handling & generation token guarding
  const stateRef = useRef<SectionNavigationState>(state);
  stateRef.current = state;

  const isLockedRef = useRef<boolean>(false);
  const transitionIdRef = useRef<number>(1);
  const smoothedVelocityRef = useRef<number>(0);
  const lastWheelTimeRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);
  const intentDecayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Dynamic commit threshold: clamp(viewportHeight * 0.10, 80, 140)
  const getCommitThreshold = useCallback(() => {
    if (typeof window === 'undefined') return 100;
    return Math.max(80, Math.min(Math.round(window.innerHeight * 0.10), 140));
  }, []);

  // Listen to authoritative scroll ownership handoffs (clears stale intent on transition from SHOWREEL -> SECTION_NAV)
  useEffect(() => {
    const unsubscribe = onScrollOwnerChange((owner: ScrollOwner) => {
      if (owner === 'SECTION_NAV') {
        isLockedRef.current = false;
        if (intentDecayTimerRef.current) clearTimeout(intentDecayTimerRef.current);
        if (safetyTimeoutRef.current) clearTimeout(safetyTimeoutRef.current);

        const currentIdx = getActiveSectionIndex(typeof window !== 'undefined' ? window.scrollY : 0);
        setState({
          phase: 'REST',
          direction: null,
          intentDistance: 0,
          commitThreshold: getCommitThreshold(),
          normalizedVelocity: 0,
          smoothedVelocity: 0,
          currentSectionIndex: currentIdx,
          targetSectionIndex: null,
          transitionId: ++transitionIdRef.current,
        });
      }
    });

    return unsubscribe;
  }, [getCommitThreshold]);

  // Update active section index from scroll position (ONLY when at REST and SECTION_NAV is active)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleScrollUpdate = () => {
      if (getScrollOwner() === 'SHOWREEL') return;
      if (stateRef.current.phase !== 'REST' || isLockedRef.current) return;

      const activeIdx = getActiveSectionIndex(window.scrollY);
      if (stateRef.current.currentSectionIndex !== activeIdx) {
        setState((prev) => ({ ...prev, currentSectionIndex: activeIdx }));
      }
    };

    window.addEventListener('scroll', handleScrollUpdate, { passive: true });
    return () => window.removeEventListener('scroll', handleScrollUpdate);
  }, []);

  // Cancel Intent Helper
  const cancelIntent = useCallback(() => {
    if (stateRef.current.phase === 'BUILDING_INTENT' && !isLockedRef.current) {
      setState((prev) => ({
        ...prev,
        phase: 'REST',
        direction: null,
        intentDistance: 0,
      }));
    }
  }, []);

  // Execute Autonomous Discrete Section Navigation
  const executeCommit = useCallback(
    (dir: NavigationDirection, targetIdx: number, velocity: number) => {
      if (getScrollOwner() === 'SHOWREEL' || isLockedRef.current) return;

      const currentIdx = getActiveSectionIndex(window.scrollY);
      const clampedTarget = Math.max(0, Math.min(targetIdx, SECTION_IDS.length - 1));
      if (currentIdx === clampedTarget) return;

      const id = ++transitionIdRef.current;
      isLockedRef.current = true;

      // Bound duration to deliberate architectural pace: 750ms to 900ms (no high-speed velocity compression)
      const normVel = Math.min(Math.abs(velocity) / VELOCITY_REFERENCE, 1.0);
      const durationMs = shouldReduceMotion
        ? 200
        : Math.max(750, Math.min(Math.round(BASE_DURATION_MS + (normVel > 0.5 ? 40 : 0)), 900));

      setState({
        phase: 'COMMITTED',
        direction: dir,
        intentDistance: 0,
        commitThreshold: getCommitThreshold(),
        normalizedVelocity: normVel,
        smoothedVelocity: velocity,
        currentSectionIndex: currentIdx,
        targetSectionIndex: clampedTarget,
        transitionId: id,
      });

      // Compute exact document target coordinates
      const targetId = SECTION_IDS[clampedTarget];
      const targetY = getSectionTargetY(targetId);

      // Smoothly navigate the viewport to target section
      scrollTo(targetY, {
        duration: durationMs / 1000,
        onComplete: () => {
          if (transitionIdRef.current !== id) return;
          if (safetyTimeoutRef.current) clearTimeout(safetyTimeoutRef.current);

          isLockedRef.current = false;
          setState({
            phase: 'REST',
            direction: null,
            intentDistance: 0,
            commitThreshold: getCommitThreshold(),
            normalizedVelocity: 0,
            smoothedVelocity: 0,
            currentSectionIndex: clampedTarget,
            targetSectionIndex: null,
            transitionId: id,
          });
        },
      });

      // Safety timeout in case onComplete callback is delayed
      if (safetyTimeoutRef.current) clearTimeout(safetyTimeoutRef.current);
      safetyTimeoutRef.current = setTimeout(() => {
        if (transitionIdRef.current !== id) return;
        isLockedRef.current = false;
        setState({
          phase: 'REST',
          direction: null,
          intentDistance: 0,
          commitThreshold: getCommitThreshold(),
          normalizedVelocity: 0,
          smoothedVelocity: 0,
          currentSectionIndex: clampedTarget,
          targetSectionIndex: null,
          transitionId: id,
        });
      }, durationMs + 100);
    },
    [scrollTo, shouldReduceMotion, getCommitThreshold]
  );

  // Trigger Commit Directly (e.g. Keyboard or UI click)
  const triggerCommit = useCallback(
    (dir: NavigationDirection) => {
      if (getScrollOwner() === 'SHOWREEL' || isLockedRef.current) return;

      const currentIdx = getActiveSectionIndex(window.scrollY);
      const currentSectionId = SECTION_IDS[currentIdx];
      const interceptor = getSubSectionInterceptor(currentSectionId);

      if (interceptor && interceptor.canConsumeIntent(dir)) {
        interceptor.handleIntent(dir);
        return;
      }

      const targetIdx = dir === 'DOWN' ? currentIdx + 1 : currentIdx - 1;

      if (targetIdx < 0 || targetIdx >= SECTION_IDS.length) return;

      executeCommit(dir, targetIdx, 400);
    },
    [executeCommit]
  );

  // Navigate to explicit section by index
  const navigateToSection = useCallback(
    (targetIdx: number, overrideDir?: NavigationDirection) => {
      if (getScrollOwner() === 'SHOWREEL' || isLockedRef.current) return;
      if (targetIdx < 0 || targetIdx >= SECTION_IDS.length) return;

      const currentIdx = getActiveSectionIndex(window.scrollY);
      if (targetIdx === currentIdx) return;

      const dir = overrideDir || (targetIdx > currentIdx ? 'DOWN' : 'UP');
      executeCommit(dir, targetIdx, 500);
    },
    [executeCommit]
  );

  // ─── Wheel & Trackpad Authoritative Capture Listener ────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleWheel = (e: WheelEvent) => {
      // 1. When Showreel or interactive dragging is active, global section nav defers completely!
      if (getScrollOwner() === 'SHOWREEL' || isInteractiveDragActive()) {
        return;
      }

      // 2. Allow normal scroll inside form controls
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;

      // 3. Always intercept and prevent native continuous page scrubbing
      e.preventDefault();
      e.stopPropagation();

      if (isLockedRef.current) {
        return;
      }

      const rawDeltaY = e.deltaY;
      if (Math.abs(rawDeltaY) < 1.5) return;

      const now = performance.now();
      const dt = Math.max(now - lastWheelTimeRef.current, 16);
      lastWheelTimeRef.current = now;

      // Velocity smoothing
      const instantVelocity = (Math.abs(rawDeltaY) / dt) * 1000;
      smoothedVelocityRef.current =
        smoothedVelocityRef.current * (1 - LERP_VELOCITY) + instantVelocity * LERP_VELOCITY;

      const dir: NavigationDirection = rawDeltaY > 0 ? 'DOWN' : 'UP';
      const currentIdx = getActiveSectionIndex(window.scrollY);
      const currentSectionId = SECTION_IDS[currentIdx];
      const interceptor = getSubSectionInterceptor(currentSectionId);

      // Boundary guard (unless interceptor can consume)
      const canSubSectionConsume = interceptor ? interceptor.canConsumeIntent(dir) : false;
      if (!canSubSectionConsume && ((dir === 'UP' && currentIdx <= 0) || (dir === 'DOWN' && currentIdx >= SECTION_IDS.length - 1))) {
        cancelIntent();
        return;
      }

      const threshold = getCommitThreshold();
      const currentIntent = stateRef.current.intentDistance;
      const currentDir = stateRef.current.direction;

      // Reset decay timer (cancels intent after 350ms if user stops scrolling)
      if (intentDecayTimerRef.current) clearTimeout(intentDecayTimerRef.current);
      intentDecayTimerRef.current = setTimeout(() => {
        cancelIntent();
      }, 350);

      // Directional accumulation
      let newIntent = currentIntent;
      if (currentDir === null || currentDir === dir) {
        newIntent += Math.abs(rawDeltaY) * 0.45;
      } else {
        // Opposite direction cancels accumulated intent
        newIntent -= Math.abs(rawDeltaY) * 0.65;
        if (newIntent <= 0) {
          cancelIntent();
          return;
        }
      }

      // Check if threshold reached -> COMMIT!
      if (newIntent >= threshold) {
        if (intentDecayTimerRef.current) clearTimeout(intentDecayTimerRef.current);

        if (interceptor && interceptor.canConsumeIntent(dir)) {
          cancelIntent();
          interceptor.handleIntent(dir);
          return;
        }

        const targetIdx = dir === 'DOWN' ? currentIdx + 1 : currentIdx - 1;
        executeCommit(dir, targetIdx, smoothedVelocityRef.current);
      } else {
        const normVel = Math.min(smoothedVelocityRef.current / VELOCITY_REFERENCE, 1.0);

        // Keep synchronous refs updated without thrashing React context tree at 120Hz
        stateRef.current.intentDistance = newIntent;
        stateRef.current.normalizedVelocity = normVel;
        stateRef.current.smoothedVelocity = smoothedVelocityRef.current;

        // Only dispatch React state update when phase or direction transitions
        if (stateRef.current.phase !== 'BUILDING_INTENT' || stateRef.current.direction !== dir) {
          setState((prev) => ({
            ...prev,
            phase: 'BUILDING_INTENT',
            direction: dir,
            intentDistance: newIntent,
            commitThreshold: threshold,
            normalizedVelocity: normVel,
            smoothedVelocity: smoothedVelocityRef.current,
          }));
        }
      }
    };

    // Attach non-passive capture listener on window (window captures all document wheel events)
    window.addEventListener('wheel', handleWheel, { passive: false, capture: true });

    return () => {
      window.removeEventListener('wheel', handleWheel, { capture: true });
      if (intentDecayTimerRef.current) clearTimeout(intentDecayTimerRef.current);
      if (safetyTimeoutRef.current) clearTimeout(safetyTimeoutRef.current);
    };
  }, [getCommitThreshold, executeCommit, cancelIntent]);

  // ─── Touch Swipe Discrete Intent Listener (Desktop Only) ───────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // On mobile viewports (<1024px) or coarse touch devices, preserve natural fluid vertical scrolling
    const isMobileOrCoarse =
      window.innerWidth < 1024 || window.matchMedia('(pointer: coarse)').matches;
    if (isMobileOrCoarse) return;

    const handleTouchStart = (e: TouchEvent) => {
      if (getScrollOwner() === 'SHOWREEL' || isInteractiveDragActive() || isLockedRef.current) return;
      if (e.touches.length === 1) {
        touchStartYRef.current = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (getScrollOwner() === 'SHOWREEL' || isInteractiveDragActive() || touchStartYRef.current === null) return;

      const currentY = e.touches[0].clientY;
      const deltaY = touchStartYRef.current - currentY; // positive = swipe up = move down
      const absDelta = Math.abs(deltaY);

      if (absDelta < 6) return;

      // Prevent continuous native scroll on desktop touch displays when swipe gesture is detected
      e.preventDefault();

      if (isLockedRef.current) return;

      const dir: NavigationDirection = deltaY > 0 ? 'DOWN' : 'UP';
      const currentIdx = getActiveSectionIndex(window.scrollY);
      const currentSectionId = SECTION_IDS[currentIdx];
      const interceptor = getSubSectionInterceptor(currentSectionId);

      const canSubSectionConsume = interceptor ? interceptor.canConsumeIntent(dir) : false;
      if (!canSubSectionConsume && ((dir === 'UP' && currentIdx <= 0) || (dir === 'DOWN' && currentIdx >= SECTION_IDS.length - 1))) {
        return;
      }

      const threshold = getCommitThreshold();

      if (absDelta >= threshold) {
        touchStartYRef.current = null;

        if (interceptor && interceptor.canConsumeIntent(dir)) {
          cancelIntent();
          interceptor.handleIntent(dir);
          return;
        }

        const targetIdx = dir === 'DOWN' ? currentIdx + 1 : currentIdx - 1;
        executeCommit(dir, targetIdx, 550);
      } else {
        stateRef.current.intentDistance = absDelta;
        if (stateRef.current.phase !== 'BUILDING_INTENT' || stateRef.current.direction !== dir) {
          setState((prev) => ({
            ...prev,
            phase: 'BUILDING_INTENT',
            direction: dir,
            intentDistance: absDelta,
            commitThreshold: threshold,
          }));
        }
      }
    };

    const handleTouchEnd = () => {
      touchStartYRef.current = null;
      if (stateRef.current.phase === 'BUILDING_INTENT') {
        cancelIntent();
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false, capture: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove, { capture: true });
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [getCommitThreshold, executeCommit, cancelIntent]);

  // ─── Keyboard Discrete Navigation Listener ─────────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (getScrollOwner() === 'SHOWREEL' || isInteractiveDragActive() || isLockedRef.current) return;

      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;

      const currentIdx = getActiveSectionIndex(window.scrollY);
      const currentSectionId = SECTION_IDS[currentIdx];
      const interceptor = getSubSectionInterceptor(currentSectionId);

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        if (interceptor && interceptor.canConsumeIntent('DOWN')) {
          interceptor.handleIntent('DOWN');
          return;
        }
        triggerCommit('DOWN');
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        if (interceptor && interceptor.canConsumeIntent('UP')) {
          interceptor.handleIntent('UP');
          return;
        }
        triggerCommit('UP');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerCommit]);

  // Context value
  const contextValue = useMemo<SectionNavigationContextValue>(
    () => ({
      ...state,
      navigateToSection,
      triggerCommit,
      cancelIntent,
    }),
    [state, navigateToSection, triggerCommit, cancelIntent]
  );

  return (
    <SectionNavigationContext.Provider value={contextValue}>
      {children}
    </SectionNavigationContext.Provider>
  );
};

export default SectionTransitionProvider;

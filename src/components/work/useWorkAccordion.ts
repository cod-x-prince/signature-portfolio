"use client";

import { useState, useRef, useCallback, useEffect } from "react";

export type PlaybackIntent = "PLAY" | "PAUSE";

export interface UseWorkAccordionReturn {
  /** Currently active column index, or null for resting state */
  activeIndex: number | null;
  /** Index of video that should be mounted, or null when idle */
  mediaIndex: number | null;
  /** Explicit playback command */
  desiredPlayback: PlaybackIntent;
  /** Whether the Work section is active in the viewport */
  isSectionInView: boolean;
  /** Whether user gesture has occurred for audio unmuting */
  userGestureUnlocked: boolean;
  /** Monotonic request token invalidating stale async callbacks */
  mediaRequestId: number;

  // Interaction handlers
  onColumnPointerEnter: (index: number) => void;
  onColumnPointerLeave: (index: number) => void;
  onContainerPointerLeave: () => void;
  onColumnKeyDown: (index: number, event: React.KeyboardEvent) => void;
  onColumnFocus: (index: number) => void;
  onColumnClick: (index: number) => void;
  setSectionInView: (inView: boolean) => void;
  clearActive: () => void;
}

export interface UseWorkAccordionOptions {
  /** Optional guard returning true when pointer leave should not collapse active column (e.g. iframe focus) */
  shouldKeepOpenOnLeave?: () => boolean;
}

const FIRST_HOVER_INTENT_MS = 70; // Brief intent filter for initial entry from rest
const CONTAINER_LEAVE_GRACE_MS = 100; // Grace window before returning to equal resting widths
const MEDIA_UNMOUNT_DELAY_MS = 750; // Allows 700ms column width collapse to complete before video DOM teardown

export function useWorkAccordion(
  itemCount: number = 5,
  options?: UseWorkAccordionOptions
): UseWorkAccordionReturn {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [mediaIndex, setMediaIndex] = useState<number | null>(null);
  const [isSectionInView, setIsSectionInView] = useState<boolean>(true);
  const [userGestureUnlocked, setUserGestureUnlocked] = useState<boolean>(false);
  const [mediaRequestId, setMediaRequestId] = useState<number>(1);

  const requestIdRef = useRef<number>(1);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveGraceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unmountTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingIndexRef = useRef<number | null>(null);
  const shouldKeepOpenRef = useRef(options?.shouldKeepOpenOnLeave);

  useEffect(() => {
    shouldKeepOpenRef.current = options?.shouldKeepOpenOnLeave;
  }, [options?.shouldKeepOpenOnLeave]);

  // Monotonic token generator
  const nextRequestId = useCallback(() => {
    requestIdRef.current += 1;
    setMediaRequestId(requestIdRef.current);
    return requestIdRef.current;
  }, []);

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    pendingIndexRef.current = null;
  }, []);

  const clearLeaveGraceTimer = useCallback(() => {
    if (leaveGraceTimerRef.current !== null) {
      clearTimeout(leaveGraceTimerRef.current);
      leaveGraceTimerRef.current = null;
    }
  }, []);

  const clearUnmountTimer = useCallback(() => {
    if (unmountTimerRef.current !== null) {
      clearTimeout(unmountTimerRef.current);
      unmountTimerRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearHoverTimer();
      clearLeaveGraceTimer();
      clearUnmountTimer();
    };
  }, [clearHoverTimer, clearLeaveGraceTimer, clearUnmountTimer]);

  // Track global user gesture for unmuted playback permission
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleGesture = () => setUserGestureUnlocked(true);
    window.addEventListener("pointerdown", handleGesture, { once: true, passive: true });
    window.addEventListener("keydown", handleGesture, { once: true, passive: true });
    window.addEventListener("touchstart", handleGesture, { once: true, passive: true });

    return () => {
      window.removeEventListener("pointerdown", handleGesture);
      window.removeEventListener("keydown", handleGesture);
      window.removeEventListener("touchstart", handleGesture);
    };
  }, []);

  // Pause playback if browser tab is hidden
  useEffect(() => {
    if (typeof document === "undefined") return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        nextRequestId();
        setActiveIndex(null);
        setMediaIndex(null);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [nextRequestId]);

  // ── Column Pointer Enter ────────────────────────────────────────────────────
  const onColumnPointerEnter = useCallback(
    (index: number) => {
      clearLeaveGraceTimer();
      clearUnmountTimer();

      // If already hovering this exact column, keep it active
      if (activeIndex === index) {
        clearHoverTimer();
        return;
      }

      // Column-to-column handoff: IMMEDIATE switch without delay or intermediate resting state
      if (activeIndex !== null && activeIndex !== index) {
        clearHoverTimer();
        nextRequestId();
        setActiveIndex(index);
        setMediaIndex(index);
        return;
      }

      // First entry from rest: brief 80ms intent window to avoid sweep flicker
      clearHoverTimer();
      pendingIndexRef.current = index;

      hoverTimerRef.current = setTimeout(() => {
        if (pendingIndexRef.current === index) {
          nextRequestId();
          setActiveIndex(index);
          setMediaIndex(index);
        }
      }, FIRST_HOVER_INTENT_MS);
    },
    [activeIndex, clearHoverTimer, clearLeaveGraceTimer, clearUnmountTimer, nextRequestId]
  );

  // ── Column Pointer Leave ────────────────────────────────────────────────────
  // Individual columns DO NOT reset activeIndex.
  // The entire 5-column parent wrapper owns the pointer boundary (Phase 6.1 requirement).
  const onColumnPointerLeave = useCallback(
    (index: number) => {
      if (pendingIndexRef.current === index) {
        clearHoverTimer();
      }
      // Strictly do not clear activeIndex here to prevent flicker when crossing borders
    },
    [clearHoverTimer]
  );

  // ── Container Pointer Leave (Entire wrapper owns reset) ───────────────────
  const onContainerPointerLeave = useCallback(() => {
    clearHoverTimer();
    clearLeaveGraceTimer();

    leaveGraceTimerRef.current = setTimeout(() => {
      if (shouldKeepOpenRef.current?.()) {
        return;
      }
      const reqId = nextRequestId();
      setActiveIndex(null);

      // Keep media mounted through full 700ms width contraction animation
      unmountTimerRef.current = setTimeout(() => {
        if (requestIdRef.current === reqId) {
          setMediaIndex(null);
        }
      }, MEDIA_UNMOUNT_DELAY_MS);
    }, CONTAINER_LEAVE_GRACE_MS);
  }, [clearHoverTimer, clearLeaveGraceTimer, nextRequestId]);

  // ── Column Click (Accessible toggle fallback) ──────────────────────────────
  const onColumnClick = useCallback(
    (index: number) => {
      clearLeaveGraceTimer();
      clearUnmountTimer();
      clearHoverTimer();
      nextRequestId();

      if (activeIndex === index) {
        setActiveIndex(null);
        unmountTimerRef.current = setTimeout(() => {
          setMediaIndex(null);
        }, MEDIA_UNMOUNT_DELAY_MS);
      } else {
        setActiveIndex(index);
        setMediaIndex(index);
      }
    },
    [activeIndex, clearHoverTimer, clearLeaveGraceTimer, clearUnmountTimer, nextRequestId]
  );

  // ── Keyboard Navigation ─────────────────────────────────────────────────────
  const onColumnKeyDown = useCallback(
    (index: number, event: React.KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onColumnClick(index);
      } else if (event.key === "Escape") {
        event.preventDefault();
        clearHoverTimer();
        clearLeaveGraceTimer();
        clearUnmountTimer();
        nextRequestId();
        setActiveIndex(null);
        setMediaIndex(null);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        const nextIdx = (index + 1) % itemCount;
        clearLeaveGraceTimer();
        clearUnmountTimer();
        nextRequestId();
        setActiveIndex(nextIdx);
        setMediaIndex(nextIdx);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        const prevIdx = (index - 1 + itemCount) % itemCount;
        clearLeaveGraceTimer();
        clearUnmountTimer();
        nextRequestId();
        setActiveIndex(prevIdx);
        setMediaIndex(prevIdx);
      }
    },
    [itemCount, onColumnClick, clearHoverTimer, clearLeaveGraceTimer, clearUnmountTimer, nextRequestId]
  );

  const onColumnFocus = useCallback(
    (index: number) => {
      clearLeaveGraceTimer();
      clearUnmountTimer();
      if (activeIndex !== index) {
        nextRequestId();
        setActiveIndex(index);
        setMediaIndex(index);
      }
    },
    [activeIndex, clearLeaveGraceTimer, clearUnmountTimer, nextRequestId]
  );

  const clearActive = useCallback(() => {
    clearHoverTimer();
    clearLeaveGraceTimer();
    clearUnmountTimer();
    nextRequestId();
    setActiveIndex(null);
    setMediaIndex(null);
  }, [clearHoverTimer, clearLeaveGraceTimer, clearUnmountTimer, nextRequestId]);

  const setSectionInView = useCallback(
    (inView: boolean) => {
      setIsSectionInView(inView);
      if (!inView) {
        clearActive();
      }
    },
    [clearActive]
  );

  const desiredPlayback: PlaybackIntent =
    isSectionInView && activeIndex !== null ? "PLAY" : "PAUSE";

  return {
    activeIndex,
    mediaIndex,
    desiredPlayback,
    isSectionInView,
    userGestureUnlocked,
    mediaRequestId,
    onColumnPointerEnter,
    onColumnPointerLeave,
    onContainerPointerLeave,
    onColumnKeyDown,
    onColumnFocus,
    onColumnClick,
    setSectionInView,
    clearActive,
  };
}

export default useWorkAccordion;

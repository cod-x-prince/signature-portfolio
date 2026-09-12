/**
 * useReelPlaybackController.ts
 *
 * Strict Hover-Driven Authoritative Media Controller for the Work / Reels section.
 *
 * Core Invariant:
 *   NO ACTIVE HOVER = NO MEDIA CANVAS = NO VIDEO ELEMENT = NO PLAYBACK
 *
 * States:
 * 1. IDLE (hoverIndex === null, mediaIndex === null):
 *    - Zero media canvas mounted.
 *    - Zero video elements in DOM.
 *    - Zero red markers on project rows.
 *    - Neutral Work background.
 *
 * 2. HOVER_PENDING (140ms intent delay):
 *    - Pointer entered a row, filtering out accidental mouse sweeps.
 *
 * 3. ACTIVE HOVER (hoverIndex: number, mediaIndex: number, desiredPlayback: 'PLAY'):
 *    - Media canvas mounts, travels in from left, and video begins playing.
 *    - Active red indicator illuminates on the hovered row.
 *
 * 4. CLOSING (hoverIndex === null, desiredPlayback: 'PAUSE'):
 *    - Video pauses immediately.
 *    - Active red indicator turns off immediately.
 *    - Media canvas exits to left.
 *    - Canvas completely unmounts from DOM after exit completes (mediaIndex -> null).
 *
 * 5. GENERATION TOKEN (mediaRequestId):
 *    - Guards all async timeouts, Promise resolutions, and exit transitions.
 *    - Prevents stale play() retries, out-of-order activations, or ghost media.
 */

import { useState, useRef, useCallback, useEffect } from 'react';

export type PlaybackIntent = 'PLAY' | 'PAUSE';

export interface ReelPlaybackControllerReturn {
  /** Actively hovered project index, or null */
  hoverIndex: number | null;
  /** Currently rendered media index, or null when idle */
  mediaIndex: number | null;
  /** Explicit playback command: 'PLAY' | 'PAUSE' */
  desiredPlayback: PlaybackIntent;
  /** Whether the Work section is active in the viewport and tab is visible */
  isWorkActive: boolean;
  /** Whether a user gesture has occurred to permit unmuted playback */
  userGestureUnlocked: boolean;
  /** Monotonic request token invalidating stale async callbacks */
  mediaRequestId: number;

  // Event handlers
  onRowPointerEnter: (index: number) => void;
  onRowPointerLeave: (index: number) => void;
  onStagePointerEnter: () => void;
  onStagePointerLeave: () => void;
  onRowKeyDown: (index: number, event: React.KeyboardEvent) => void;
  onRowFocus: (index: number) => void;
  setWorkActive: (active: boolean) => void;
  setActiveProjectManual: (index: number) => void;
  clearActiveProject: () => void;
}

const BASE_HOVER_INTENT_MS = 140; // 120–180ms intent window
const RAPID_HOVER_INTENT_MS = 180; // Adaptive threshold during rapid traversal
const CANVAS_EXIT_DURATION_MS = 480; // Allows Framer Motion exit animation to finish before DOM unmount

export function useReelPlaybackController(): ReelPlaybackControllerReturn {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [mediaIndex, setMediaIndex] = useState<number | null>(null);
  const [isWorkActive, setIsWorkActive] = useState<boolean>(true);
  const [userGestureUnlocked, setUserGestureUnlocked] = useState<boolean>(false);
  const [mediaRequestId, setMediaRequestId] = useState<number>(1);

  // References for synchronous token checks and timer management
  const requestIdRef = useRef<number>(1);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const exitUnmountTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingHoverTokenRef = useRef<number>(0);
  const pendingIndexRef = useRef<number | null>(null);
  const lastLeaveTimeRef = useRef<number>(0);

  // Computed desired playback: PLAY only when actively hovered and Work is visible
  const desiredPlayback: PlaybackIntent =
    isWorkActive && hoverIndex !== null ? 'PLAY' : 'PAUSE';

  // Request Invalidation Helper
  const nextRequestId = useCallback(() => {
    requestIdRef.current += 1;
    setMediaRequestId(requestIdRef.current);
    return requestIdRef.current;
  }, []);

  // Timer Clear Helpers
  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    pendingIndexRef.current = null;
    pendingHoverTokenRef.current += 1;
  }, []);

  const clearExitUnmountTimer = useCallback(() => {
    if (exitUnmountTimerRef.current !== null) {
      clearTimeout(exitUnmountTimerRef.current);
      exitUnmountTimerRef.current = null;
    }
  }, []);

  // Cleanup pending timers on unmount
  useEffect(() => {
    return () => {
      clearHoverTimer();
      clearExitUnmountTimer();
    };
  }, [clearHoverTimer, clearExitUnmountTimer]);

  // Global User Gesture Listener
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleGesture = () => {
      setUserGestureUnlocked(true);
    };

    window.addEventListener('pointerdown', handleGesture, { once: true, passive: true });
    window.addEventListener('keydown', handleGesture, { once: true, passive: true });
    window.addEventListener('touchstart', handleGesture, { once: true, passive: true });

    return () => {
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('keydown', handleGesture);
      window.removeEventListener('touchstart', handleGesture);
    };
  }, []);

  // Tab Visibility Listener
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const handleVisibilityChange = () => {
      const isVisible = document.visibilityState === 'visible';
      setIsWorkActive(isVisible);
      if (!isVisible) {
        // Invalidate requests when tab is hidden
        nextRequestId();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [nextRequestId]);

  // Pointer Enter Row
  const onRowPointerEnter = useCallback(
    (index: number) => {
      clearExitUnmountTimer();

      // If already hovering this exact row, do nothing
      if (hoverIndex === index) {
        clearHoverTimer();
        return;
      }

      // Direct switch if already in an active hover session
      if (hoverIndex !== null && hoverIndex !== index) {
        clearHoverTimer();
        nextRequestId();
        setHoverIndex(index);
        setMediaIndex(index);
        return;
      }

      // Adaptive hover intent threshold
      const now = performance.now();
      const timeSinceLastLeave = now - lastLeaveTimeRef.current;
      const intentDelay = timeSinceLastLeave < 250 ? RAPID_HOVER_INTENT_MS : BASE_HOVER_INTENT_MS;

      clearHoverTimer();
      const currentToken = ++pendingHoverTokenRef.current;
      pendingIndexRef.current = index;

      hoverTimerRef.current = setTimeout(() => {
        if (pendingHoverTokenRef.current === currentToken && pendingIndexRef.current === index) {
          nextRequestId();
          setHoverIndex(index);
          setMediaIndex(index);
        }
      }, intentDelay);
    },
    [hoverIndex, clearHoverTimer, clearExitUnmountTimer, nextRequestId]
  );

  // Pointer Leave Row
  const onRowPointerLeave = useCallback(
    (index: number) => {
      lastLeaveTimeRef.current = performance.now();

      // Cancel pending hover intent if left before resolution
      if (pendingIndexRef.current === index) {
        clearHoverTimer();
      }

      // If leaving the currently active hover row
      if (hoverIndex === index) {
        clearHoverTimer();
        clearExitUnmountTimer();
        const reqId = nextRequestId(); // Invalidate current play requests immediately
        setHoverIndex(null);

        // Allow canvas exit animation (~460ms) to finish before unmounting video DOM completely
        exitUnmountTimerRef.current = setTimeout(() => {
          if (requestIdRef.current === reqId) {
            setMediaIndex(null);
          }
        }, CANVAS_EXIT_DURATION_MS);
      }
    },
    [hoverIndex, clearHoverTimer, clearExitUnmountTimer, nextRequestId]
  );

  // Preview Stage Pointer Interaction
  const onStagePointerEnter = useCallback(() => {
    clearExitUnmountTimer();
  }, [clearExitUnmountTimer]);

  const onStagePointerLeave = useCallback(() => {
    if (hoverIndex !== null) {
      clearExitUnmountTimer();
      const reqId = nextRequestId();
      setHoverIndex(null);

      exitUnmountTimerRef.current = setTimeout(() => {
        if (requestIdRef.current === reqId) {
          setMediaIndex(null);
        }
      }, CANVAS_EXIT_DURATION_MS);
    }
  }, [hoverIndex, clearExitUnmountTimer, nextRequestId]);

  // Keyboard navigation
  const onRowKeyDown = useCallback(
    (index: number, event: React.KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        clearExitUnmountTimer();
        if (hoverIndex === index) {
          nextRequestId();
          setHoverIndex(null);
          setMediaIndex(null);
        } else {
          nextRequestId();
          setHoverIndex(index);
          setMediaIndex(index);
        }
      } else if (event.key === 'Escape') {
        event.preventDefault();
        clearHoverTimer();
        clearExitUnmountTimer();
        nextRequestId();
        setHoverIndex(null);
        setMediaIndex(null);
      }
    },
    [hoverIndex, clearHoverTimer, clearExitUnmountTimer, nextRequestId]
  );

  const onRowFocus = useCallback(
    (index: number) => {
      if (hoverIndex !== index) {
        clearExitUnmountTimer();
        nextRequestId();
        setHoverIndex(index);
        setMediaIndex(index);
      }
    },
    [hoverIndex, clearExitUnmountTimer, nextRequestId]
  );

  const setActiveProjectManual = useCallback(
    (index: number) => {
      clearExitUnmountTimer();
      nextRequestId();
      setHoverIndex(index);
      setMediaIndex(index);
    },
    [clearExitUnmountTimer, nextRequestId]
  );

  const clearActiveProject = useCallback(() => {
    clearHoverTimer();
    clearExitUnmountTimer();
    nextRequestId();
    setHoverIndex(null);
    setMediaIndex(null);
  }, [clearHoverTimer, clearExitUnmountTimer, nextRequestId]);

  const setWorkActive = useCallback(
    (active: boolean) => {
      setIsWorkActive(active);
      if (!active) {
        // If Work section leaves viewport, pause and dismiss media
        clearHoverTimer();
        clearExitUnmountTimer();
        nextRequestId();
        setHoverIndex(null);
        setMediaIndex(null);
      }
    },
    [clearHoverTimer, clearExitUnmountTimer, nextRequestId]
  );

  return {
    hoverIndex,
    mediaIndex,
    desiredPlayback,
    isWorkActive,
    userGestureUnlocked,
    mediaRequestId,
    onRowPointerEnter,
    onRowPointerLeave,
    onStagePointerEnter,
    onStagePointerLeave,
    onRowKeyDown,
    onRowFocus,
    setWorkActive,
    setActiveProjectManual,
    clearActiveProject,
  };
}

export default useReelPlaybackController;

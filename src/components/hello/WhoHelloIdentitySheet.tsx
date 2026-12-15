"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { EASE_SHUTTER } from '@/lib/intro-state';
import { normalizeWheelDeltaY } from '@/lib/scroll-utils';
import { HelloAboutPanel } from './HelloAboutPanel';
import { LiquidGlassNotch } from './LiquidGlassNotch';
import { FilmGrainOverlay } from '@/components/shared/FilmGrainOverlay';

// ─────────────────────────────────────────────────────────────────────────────
// SPECIFICATION CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────
const SHUTTER_DURATION_SEC = 1.05; // Smooth cubic shutter travel per direction
const HOLD_DURATION_MS     = 3000; // Spec §4 Step 4: hold fully open for 3000ms

// ─── SCROLL-TO-CLOSE MECHANISM (Spec Part 6) ───────────────────────────────
const WHEEL_CLOSE_THRESHOLD        = 360; // Sustained downward wheel delta (px)
const WHEEL_MIN_EVENTS             = 3;   // Minimum distinct wheel events in gesture
const WHEEL_DECAY_MS               = 220; // Idle reset window between wheel ticks
const TOUCH_CLOSE_THRESHOLD        = 180; // Intentional upward drag distance (px)
const SCROLL_BOUNDARY_COOLDOWN_MS  = 450; // Post-scroll inertia cooldown at bottom
const CARD_INTERACTION_GRACE_MS    = 500; // Grace window after interacting with a card

// ─────────────────────────────────────────────────────────────────────────────
// ANIMATION STATE MACHINE — 7 mutually exclusive states (Spec §5)
// ─────────────────────────────────────────────────────────────────────────────
type PanelState =
  | 'resting'          // Shutter retracted above viewport. Handle flush at top.
  | 'auto-entering'    // Auto: shutter travelling down into view
  | 'auto-holding'     // Auto: visible for 3000ms hold, handle at bottom
  | 'auto-exiting'     // Auto: shutter travelling back up
  | 'manually-entering'// User click: shutter travelling down
  | 'manually-open'    // User: shutter open indefinitely, handle at bottom
  | 'manually-exiting';// User click: shutter travelling back up

// ─────────────────────────────────────────────────────────────────────────────
// WhoHelloIdentitySheet — Main Component
// ─────────────────────────────────────────────────────────────────────────────

interface WhoHelloIdentitySheetProps {
  className?: string;
  isHandoffComplete?: boolean;
  autoOpenOnHandoff?: boolean;
}

export const WhoHelloIdentitySheet: React.FC<WhoHelloIdentitySheetProps> = ({
  className = '',
  isHandoffComplete = true,
  autoOpenOnHandoff = true,
}) => {
  // ─── REDUCED MOTION & SMOOTH SCROLL ──────────────────────────────────────
  const shouldReduceMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();

  // ─── STATE MACHINE (Spec §5) ─────────────────────────────────────────────
  const [panelState, _setPanelState] = useState<PanelState>('resting');
  const panelStateRef = useRef<PanelState>('resting');

  // Synchronous state setter ensuring panelStateRef is always updated immediately
  const setPanelState = useCallback((nextState: PanelState) => {
    panelStateRef.current = nextState;
    _setPanelState(nextState);
  }, []);

  // Derive convenience booleans from state machine
  const isOpen =
    panelState === 'manually-open' ||
    panelState === 'manually-entering' ||
    panelState === 'auto-holding';

  const isTargetVisible =
    panelState === 'auto-entering' ||
    panelState === 'auto-holding' ||
    panelState === 'manually-entering' ||
    panelState === 'manually-open';

  // ─── REFS ────────────────────────────────────────────────────────────────
  const containerRef      = useRef<HTMLDivElement>(null);
  const triggerRef        = useRef<HTMLButtonElement>(null);

  // Timer tracking refs
  const autoGuardRef      = useRef<boolean>(false);   // Prevents auto-sequence replaying
  const holdTimerRef      = useRef<ReturnType<typeof setTimeout> | null>(null);
  const manualGuardRef    = useRef<boolean>(false);   // Prevents auto re-trigger after manual close
  const prevHandoffRef    = useRef<boolean>(false);
  const hasSettledInitialCloseRef = useRef<boolean>(false);

  // Scrollable Bento container & gesture tracking refs (Spec Parts 4, 5, 6)
  const scrollContainerRef      = useRef<HTMLDivElement>(null);
  const wheelAccumulatorRef     = useRef<number>(0);
  const wheelEventCountRef      = useRef<number>(0);
  const wheelResetTimerRef      = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastInternalScrollAtRef = useRef<number>(0);
  const lastCardInteractionAtRef = useRef<number>(0);
  const touchStartYRef          = useRef<number>(0);
  const touchStartScrollTopRef  = useRef<number>(0);
  const isTouchActiveRef        = useRef<boolean>(false);
  const touchBlockedByCardRef   = useRef<boolean>(false);
  const isScrollLockedRef       = useRef<boolean>(false);

  // Magnetic offset & Fresnel pointer ratio state for HELLO optical glass notch
  const [circleMagneticOffset, setCircleMagneticOffset] = useState({ x: 0, y: 0 });
  const [notchPointerRatio, setNotchPointerRatio] = useState({ x: 0.5, y: 0.2 });
  const [portraitFailed, setPortraitFailed] = useState(false);

  // Container sizing for responsive layout
  const [containerWidth, setContainerWidth]   = useState(1200);
  const [containerHeight, setContainerHeight] = useState(900);

  // Keep panelStateRef in sync
  useEffect(() => {
    panelStateRef.current = panelState;
  }, [panelState]);

  // ─── WINDOW DIMENSIONS ───────────────────────────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const update = () => {
      setContainerHeight(window.innerHeight);
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerWidth(rect.width || window.innerWidth);
      } else {
        setContainerWidth(window.innerWidth);
      }
    };
    update();
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  // ─── SHEET GEOMETRY ──────────────────────────────────────────────────────
  const isMobile = containerWidth < 768;
  const isTablet = containerWidth >= 768 && containerWidth < 1024;
  const desktopSheetHeight = Math.max(320, Math.min(Math.round(containerHeight * 0.38), 430));
  const sheetHeight = isMobile ? 580 : isTablet ? 390 : desktopSheetHeight;

  useEffect(() => {
    if (typeof document !== 'undefined' && !isMobile && !isTablet) {
      document.documentElement.style.setProperty('--horizon-height', `${sheetHeight}px`);
    }
  }, [sheetHeight, isMobile, isTablet]);

  // ─── SYNCHRONIZE who-sheet-state-change events ───────────────────────────
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('who-sheet-state-change', {
          detail: {
            isOpen,
            panelState,
            isActive: panelState !== 'resting',
            hasInitialSettled: hasSettledInitialCloseRef.current,
          },
        })
      );
    }
  }, [isOpen, panelState]);

  // ─── DECLARATIVE SHUTTER COMPLETION HANDLER ──────────────────────────────
  const handleShutterAnimationComplete = useCallback(
    (definition: unknown) => {
      const def =
        typeof definition === 'object' && definition !== null
          ? (definition as Record<string, unknown>)
          : null;
      if (!def || !('y' in def)) return;

      const currentState = panelStateRef.current;

      if (def.y === '0%') {
        if (currentState === 'auto-entering') {
          setPanelState('auto-holding');
          if (holdTimerRef.current !== null) {
            clearTimeout(holdTimerRef.current);
          }
          holdTimerRef.current = setTimeout(() => {
            holdTimerRef.current = null;
            if (panelStateRef.current === 'auto-holding') {
              setPanelState('auto-exiting');
            }
          }, HOLD_DURATION_MS);
        } else if (currentState === 'manually-entering') {
          setPanelState('manually-open');
        }
      } else if (def.y === '-100%') {
        if (currentState === 'auto-exiting' || currentState === 'manually-exiting') {
          if (!hasSettledInitialCloseRef.current) {
            hasSettledInitialCloseRef.current = true;
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('who-sheet-initial-settled'));
            }
          }
          setPanelState('resting');
        }
      }
    },
    [setPanelState]
  );

  // ─── AUTO SEQUENCE (Spec §2) ─────────────────────────────────────────────
  /**
   * Run the automatic first-arrival introduction sequence.
   * Guard: runs only once per page load. Never reruns.
   * Spec §5: auto-entering → auto-holding → auto-exiting → resting
   */
  const runAutoSequence = useCallback(() => {
    if (autoGuardRef.current) return;
    if (
      panelStateRef.current === 'manually-open' ||
      panelStateRef.current === 'manually-entering' ||
      panelStateRef.current === 'manually-exiting'
    ) return;

    autoGuardRef.current = true;
    setPanelState('auto-entering');
  }, [setPanelState]);

  // ─── MANUAL OPEN (Spec §3) ───────────────────────────────────────────────
  const openManually = useCallback(() => {
    if (
      panelStateRef.current === 'manually-open' ||
      panelStateRef.current === 'manually-entering'
    ) return;

    if (holdTimerRef.current !== null) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    manualGuardRef.current = true;

    // If already fully down in auto-holding, promote directly without re-animating
    if (panelStateRef.current === 'auto-holding') {
      setPanelState('manually-open');
      return;
    }

    setPanelState('manually-entering');
  }, [setPanelState]);

  // ─── MANUAL CLOSE (Spec §3) ─────────────────────────────────────────────
  const closeManually = useCallback(() => {
    if (
      panelStateRef.current === 'resting' ||
      panelStateRef.current === 'manually-exiting'
    ) return;

    if (holdTimerRef.current !== null) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    setPanelState('manually-exiting');
  }, [setPanelState]);

  // ─── EVENT LISTENERS ─────────────────────────────────────────────────────

  // Listen for open-hello-sheet custom event (glides back to Hero first if scrolled)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOpenEvent = () => {
      if (window.scrollY > 12) {
        scrollTo(0, {
          duration: window.scrollY > 240 ? 1.05 : 0.5,
          onComplete: () => openManually(),
        });
      } else {
        if (window.scrollY > 0) {
          scrollTo(0, { immediate: true });
        }
        openManually();
      }
    };
    window.addEventListener('open-hello-sheet', handleOpenEvent);
    return () => window.removeEventListener('open-hello-sheet', handleOpenEvent);
  }, [openManually, scrollTo]);

  // isHandoffComplete prop rising-edge trigger (300ms after hero settles)
  useEffect(() => {
    const wasComplete = prevHandoffRef.current;
    prevHandoffRef.current = Boolean(isHandoffComplete);

    if (!wasComplete && isHandoffComplete) {
      if (autoOpenOnHandoff && !manualGuardRef.current) {
        const timer = setTimeout(() => {
          runAutoSequence();
        }, 300);
        return () => clearTimeout(timer);
      }
      if (!autoOpenOnHandoff && !hasSettledInitialCloseRef.current) {
        hasSettledInitialCloseRef.current = true;
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('who-sheet-initial-settled'));
        }
      }
    }
  }, [isHandoffComplete, autoOpenOnHandoff, runAutoSequence]);

  // Global Escape key to retract shutter (Spec §6)
  useEffect(() => {
    if (!isOpen) return;
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeManually();
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [isOpen, closeManually]);

  // Keyboard navigation on container
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        closeManually();
      }
    },
    [isOpen, closeManually]
  );

  // ─── CLEANUP ON UNMOUNT ──────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) {
        clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
    };
  }, []);

  // ─── BACKGROUND SCROLL LOCK (Spec Part 5) ──────────────────────────────
  // Uses overflow: hidden + scrollbar-gutter: stable (in globals.css) to avoid
  // synchronous body position:fixed layout reflow during shutter entrance.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const shouldLock = panelState !== 'resting';

    if (shouldLock && !isScrollLockedRef.current) {
      const prevHtmlOverflow = document.documentElement.style.overflow;
      const prevBodyOverflow = document.body.style.overflow;
      const prevBodyOverscroll = document.body.style.overscrollBehavior;

      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      document.body.style.overscrollBehavior = 'none';

      isScrollLockedRef.current = true;

      return () => {
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
        document.body.style.overscrollBehavior = prevBodyOverscroll;
        isScrollLockedRef.current = false;
      };
    }
  }, [panelState]);

  // ─── SCROLL-TO-CLOSE GESTURE (Forward-only + Reading Protection) ─────────
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const resetWheelGesture = () => {
      wheelAccumulatorRef.current = 0;
      wheelEventCountRef.current = 0;
      if (wheelResetTimerRef.current) {
        clearTimeout(wheelResetTimerRef.current);
        wheelResetTimerRef.current = null;
      }
    };

    const isInteractivityOpen = panelState === 'manually-open' || panelState === 'auto-holding';
    if (!isInteractivityOpen) {
      resetWheelGesture();
      return;
    }

    const container = scrollContainerRef.current;

    const isReadingOrInteracting = (target: EventTarget | null): boolean => {
      if (target instanceof Element) {
        if (target.closest('[data-hello-card="true"]')) return true;
        if (target.closest('a, button, input, textarea, iframe')) return true;
      }
      if (Date.now() - lastCardInteractionAtRef.current < CARD_INTERACTION_GRACE_MS) {
        return true;
      }
      const selection = window.getSelection();
      if (selection && selection.toString().trim().length > 0) {
        return true;
      }
      const activeEl = document.activeElement;
      if (
        activeEl instanceof Element &&
        activeEl.closest('[data-hello-card="true"] a, [data-hello-card="true"] button, [data-hello-card="true"] iframe, [data-hello-card="true"] input, [data-hello-card="true"] textarea')
      ) {
        return true;
      }
      return false;
    };

    const markCardActivity = (e: Event) => {
      if (e.target instanceof Element && e.target.closest('[data-hello-card="true"]')) {
        lastCardInteractionAtRef.current = Date.now();
        resetWheelGesture();
      }
    };

    const handleInternalScroll = () => {
      lastInternalScrollAtRef.current = Date.now();
      resetWheelGesture();
    };

    // 1. DESKTOP MOUSE WHEEL & TRACKPAD (Forward downward scroll only)
    const handleWheel = (e: WheelEvent) => {
      if (panelStateRef.current !== 'manually-open' && panelStateRef.current !== 'auto-holding') return;

      // Disable reverse scroll (upward) completely
      if (e.deltaY <= 0) {
        resetWheelGesture();
        return;
      }

      // Never disturb reading or interacting with Bento cards / 3D playground / links
      if (isReadingOrInteracting(e.target)) {
        resetWheelGesture();
        return;
      }

      let canAttemptDismiss = true;
      if (container) {
        const { scrollTop, scrollHeight, clientHeight } = container;
        const hasScrollableContent = scrollHeight > clientHeight + 4;
        if (hasScrollableContent) {
          const isAtBottom = scrollTop + clientHeight >= scrollHeight - 2;
          const isCooldownActive =
            Date.now() - lastInternalScrollAtRef.current < SCROLL_BOUNDARY_COOLDOWN_MS;
          if (!isAtBottom || isCooldownActive) {
            canAttemptDismiss = false;
          }
        }
      }

      if (!canAttemptDismiss) {
        if (container && container.scrollHeight > container.clientHeight + 4 && !shouldReduceMotion) {
          const delta = normalizeWheelDeltaY(e, 0.86);
          if (delta !== 0) {
            if (e.cancelable) e.preventDefault();
            const maxTop = Math.max(0, container.scrollHeight - container.clientHeight);
            if (!scrollRafId) {
              scrollCurrentTop = container.scrollTop;
              scrollTargetTop = scrollCurrentTop;
            }
            scrollTargetTop = Math.max(0, Math.min(maxTop, scrollTargetTop + delta));
            if (!scrollRafId) {
              scrollLastFrame = performance.now();
              scrollRafId = window.requestAnimationFrame(runTouchScrollFrame);
            }
          }
        }
        resetWheelGesture();
        return;
      }

      // Prevent downward wheel from leaking while shutter is open
      if (e.cancelable) {
        e.preventDefault();
      }

      wheelAccumulatorRef.current += e.deltaY;
      wheelEventCountRef.current += 1;

      if (
        wheelAccumulatorRef.current >= WHEEL_CLOSE_THRESHOLD &&
        wheelEventCountRef.current >= WHEEL_MIN_EVENTS
      ) {
        resetWheelGesture();
        closeManually();
      } else {
        if (wheelResetTimerRef.current) clearTimeout(wheelResetTimerRef.current);
        wheelResetTimerRef.current = setTimeout(resetWheelGesture, WHEEL_DECAY_MS);
      }
    };

    const handleWheelReverseSmooth = (e: WheelEvent) => {
      if (panelStateRef.current !== 'manually-open' && panelStateRef.current !== 'auto-holding') return;
      if (e.deltaY >= 0 || shouldReduceMotion) return;
      if (!container || container.scrollHeight <= container.clientHeight + 4) return;
      if (isReadingOrInteracting(e.target)) return;

      const delta = normalizeWheelDeltaY(e, 0.86);
      if (delta === 0) return;
      if (e.cancelable) e.preventDefault();
      const maxTop = Math.max(0, container.scrollHeight - container.clientHeight);
      if (!scrollRafId) {
        scrollCurrentTop = container.scrollTop;
        scrollTargetTop = scrollCurrentTop;
      }
      scrollTargetTop = Math.max(0, Math.min(maxTop, scrollTargetTop + delta));
      if (!scrollRafId) {
        scrollLastFrame = performance.now();
        scrollRafId = window.requestAnimationFrame(runTouchScrollFrame);
      }
    };

    // 2. MOBILE & TABLET WEIGHTED DELAYED SCROLL + FORWARD UPWARD SWIPE TO CLOSE
    let scrollCurrentTop = container ? container.scrollTop : 0;
    let scrollTargetTop = scrollCurrentTop;
    let scrollVelocity = 0;
    let scrollRafId = 0;
    let scrollLastFrame = 0;
    let prevTouchY = 0;
    let prevTouchTime = 0;
    let movedEnoughToScroll = false;

    const cancelTouchScroll = () => {
      if (scrollRafId) {
        window.cancelAnimationFrame(scrollRafId);
        scrollRafId = 0;
      }
    };

    const runTouchScrollFrame = (now: number) => {
      if (!container) {
        scrollRafId = 0;
        return;
      }
      const dt = scrollLastFrame ? Math.min(0.05, Math.max(0.001, (now - scrollLastFrame) / 1000)) : 1 / 60;
      scrollLastFrame = now;

      const maxTop = Math.max(0, container.scrollHeight - container.clientHeight);
      scrollTargetTop = Math.max(0, Math.min(maxTop, scrollTargetTop));

      const rate = isTouchActiveRef.current ? 10 : 5.4;
      const alpha = 1 - Math.exp(-dt * rate);
      scrollCurrentTop += (scrollTargetTop - scrollCurrentTop) * alpha;
      container.scrollTop = scrollCurrentTop;
      lastInternalScrollAtRef.current = Date.now();

      if (Math.abs(scrollTargetTop - scrollCurrentTop) > 0.35 || isTouchActiveRef.current) {
        scrollRafId = window.requestAnimationFrame(runTouchScrollFrame);
      } else {
        container.scrollTop = scrollTargetTop;
        scrollCurrentTop = scrollTargetTop;
        scrollRafId = 0;
      }
    };

    const handleContainerTouchStart = (e: TouchEvent) => {
      if (!container || e.touches.length !== 1) return;
      if (panelStateRef.current !== 'manually-open' && panelStateRef.current !== 'auto-holding') return;
      cancelTouchScroll();
      scrollCurrentTop = container.scrollTop;
      scrollTargetTop = scrollCurrentTop;
      scrollVelocity = 0;
      prevTouchY = e.touches[0].clientY;
      prevTouchTime = performance.now();
      movedEnoughToScroll = false;
    };

    const handleContainerTouchMove = (e: TouchEvent) => {
      if (!container || e.touches.length !== 1 || shouldReduceMotion) return;
      if (panelStateRef.current !== 'manually-open' && panelStateRef.current !== 'auto-holding') return;

      const maxTop = container.scrollHeight - container.clientHeight;
      if (maxTop <= 4) return;

      const touchY = e.touches[0].clientY;
      const now = performance.now();
      const dy = prevTouchY - touchY;
      const dt = Math.max(4, now - prevTouchTime);

      if (!movedEnoughToScroll && Math.abs(touchStartYRef.current - touchY) > 5) {
        movedEnoughToScroll = true;
      }

      const canScrollDown = dy > 0 && scrollCurrentTop < maxTop - 1;
      const canScrollUp = dy < 0 && scrollCurrentTop > 1;
      if (movedEnoughToScroll && (canScrollDown || canScrollUp)) {
        if (e.cancelable) e.preventDefault();
        scrollTargetTop = Math.max(0, Math.min(maxTop, scrollTargetTop + dy));
        scrollVelocity = (dy / dt) * 1000;
        if (!scrollRafId) {
          scrollLastFrame = performance.now();
          scrollRafId = window.requestAnimationFrame(runTouchScrollFrame);
        }
      }

      prevTouchY = touchY;
      prevTouchTime = now;
    };

    const handleContainerTouchEnd = () => {
      if (!container || shouldReduceMotion) return;
      const maxTop = container.scrollHeight - container.clientHeight;
      if (maxTop <= 4 || !movedEnoughToScroll) return;

      const clampedVel = Math.max(-1400, Math.min(1400, scrollVelocity));
      if (Math.abs(clampedVel) > 60) {
        scrollTargetTop = Math.max(0, Math.min(maxTop, scrollTargetTop + clampedVel * 0.24));
        if (!scrollRafId) {
          scrollLastFrame = performance.now();
          scrollRafId = window.requestAnimationFrame(runTouchScrollFrame);
        }
      }
      scrollVelocity = 0;
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (panelStateRef.current !== 'manually-open' && panelStateRef.current !== 'auto-holding') return;
      if (e.touches.length !== 1) return;
      touchStartYRef.current = e.touches[0].clientY;
      touchStartScrollTopRef.current = container?.scrollTop || 0;
      touchBlockedByCardRef.current = isReadingOrInteracting(e.target);
      isTouchActiveRef.current = true;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isTouchActiveRef.current || e.touches.length !== 1) return;
      if (panelStateRef.current !== 'manually-open' && panelStateRef.current !== 'auto-holding') return;
      if (touchBlockedByCardRef.current) return;

      const currentY = e.touches[0].clientY;
      const diffY = currentY - touchStartYRef.current;

      // Disable reverse scroll (swiping down) completely: only upward swipe (diffY < 0)
      if (diffY >= 0) return;

      let canAttemptDismiss = true;
      if (container) {
        const { scrollTop, scrollHeight, clientHeight } = container;
        const hasScrollableContent = scrollHeight > clientHeight + 4;
        if (hasScrollableContent) {
          const startedAtBottom = touchStartScrollTopRef.current + clientHeight >= scrollHeight - 2;
          const stillAtBottom = scrollTop + clientHeight >= scrollHeight - 2;
          const isCooldownActive =
            Date.now() - lastInternalScrollAtRef.current < SCROLL_BOUNDARY_COOLDOWN_MS;
          if (!startedAtBottom || !stillAtBottom || isCooldownActive) {
            canAttemptDismiss = false;
          }
        }
      }

      if (!canAttemptDismiss) return;

      if (Math.abs(diffY) >= TOUCH_CLOSE_THRESHOLD) {
        isTouchActiveRef.current = false;
        closeManually();
      }
    };

    const handleTouchEnd = () => {
      isTouchActiveRef.current = false;
      touchBlockedByCardRef.current = false;
    };

    if (container) {
      container.addEventListener('scroll', handleInternalScroll, { passive: true });
      container.addEventListener('pointermove', markCardActivity, { passive: true });
      container.addEventListener('pointerdown', markCardActivity, { passive: true });
      container.addEventListener('touchstart', handleContainerTouchStart, { passive: true });
      container.addEventListener('touchmove', handleContainerTouchMove, { passive: false });
      container.addEventListener('touchend', handleContainerTouchEnd, { passive: true });
      container.addEventListener('touchcancel', handleContainerTouchEnd, { passive: true });
    }
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('wheel', handleWheelReverseSmooth, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      cancelTouchScroll();
      if (container) {
        container.removeEventListener('scroll', handleInternalScroll);
        container.removeEventListener('pointermove', markCardActivity);
        container.removeEventListener('pointerdown', markCardActivity);
        container.removeEventListener('touchstart', handleContainerTouchStart);
        container.removeEventListener('touchmove', handleContainerTouchMove);
        container.removeEventListener('touchend', handleContainerTouchEnd);
        container.removeEventListener('touchcancel', handleContainerTouchEnd);
      }
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('wheel', handleWheelReverseSmooth);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      resetWheelGesture();
    };
  }, [panelState, closeManually, shouldReduceMotion]);

  // ─── OPTICAL GLASS NOTCH TACTILE INTERACTIONS ────────────────────────────
  const handleTriggerMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (shouldReduceMotion) return;
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = (e.clientX - centerX) * 0.12;
    const deltaY = (e.clientY - centerY) * 0.12;
    setCircleMagneticOffset({
      x: Math.max(-5, Math.min(5, deltaX)),
      // Tactile affordance: subtle downward pull when closed at top, subtle upward push when open at bottom
      y: isOpen ? Math.max(-3, Math.min(0, deltaY)) : Math.max(0, Math.min(3, deltaY)),
    });
    setNotchPointerRatio({
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / (rect.width || 1))),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / (rect.height || 1))),
    });
  };

  const handleTriggerMouseLeave = () => {
    setCircleMagneticOffset({ x: 0, y: 0 });
    setNotchPointerRatio({ x: 0.5, y: 0.2 });
  };

  // Handle click toggles the physical roller-shutter mechanism (Spec §2 & §5)
  // When at top (closed): pulls shutter down into view.
  // When at bottom (open): pushes/retracts shutter back up.
  // If clicked mid-travel: cancels automatic sequence and transfers to manual control.
  const handleHandleClick = (e: React.MouseEvent) => {
    e.stopPropagation();

    // Cancel any auto sequence hold timer
    if (holdTimerRef.current !== null) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    // Manual interaction takes permanent ownership (Spec §5)
    manualGuardRef.current = true;

    // Toggle: if currently open, auto-holding, or entering, close it!
    if (
      panelStateRef.current === 'manually-open' ||
      panelStateRef.current === 'auto-holding' ||
      panelStateRef.current === 'manually-entering' ||
      panelStateRef.current === 'auto-entering'
    ) {
      closeManually();
      return;
    }

    // Otherwise (resting, exiting), align to Hero if scrolled down so the shutter opens strictly inside Hero
    if (typeof window !== 'undefined' && window.scrollY > 12) {
      scrollTo(0, {
        duration: window.scrollY > 240 ? 0.55 : 0.35,
        onComplete: () => openManually(),
      });
      return;
    }

    openManually();
  };

  // ─── DERIVED DISPLAY STATE ───────────────────────────────────────────────
  // Keep Bento content visible throughout the entire open & closing travel
  const isContentVisible = panelState !== 'resting';
  const isStageSettledOpen =
    panelState === 'manually-open' || panelState === 'auto-holding';

  // Reset internal scroll position cleanly when closed
  useEffect(() => {
    if (panelState === 'resting' && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [panelState]);

  // Panel is accessible to pointer events when open or holding
  const panelPointerEvents =
    panelState === 'manually-open' ||
    panelState === 'auto-holding'
      ? 'auto'
      : 'none';

  // ─── RENDER ──────────────────────────────────────────────────────────────
  return (
    <div
      ref={containerRef}
      id="hello-identity-sheet"
      role="region"
      aria-label="Identity Information for Parmbeer Singh"
      data-expanded={isOpen}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      data-qa-horizon-sheet="true"
      data-panel-state={panelState}
      className={`sticky top-0 left-0 right-0 w-full h-[56px] select-none z-50 pointer-events-none overflow-visible ${className}`}
      style={{
        // Responsive CSS custom properties for the full-pill optical glass notch
        ['--handle-width' as string]: 'clamp(128px, 12vw, 148px)',
        ['--handle-height' as string]: '44px',
      }}
    >
      {/* ── 70svh PHYSICAL ROLLER-SHUTTER ASSEMBLY ────────────────────────
          Height: 70svh.
          When CLOSED: translateY(-100%).
            - Panel is at y in [-70svh, 0] (completely above viewport).
            - Pull handle (attached at top: calc(100% - 1px)) sits at y in [0, handleH] (flush at top of viewport).
          When OPEN: translateY(0).
            - Panel is at y in [0, 70svh] (exactly 70svh in viewport).
            - Pull handle sits at y in [70svh, 70svh + handleH] (at bottom edge of 70svh panel).
          The panel and handle are physically joined in this single wrapper and
          share the exact same GPU-accelerated translate3d driver.
          The remaining 30% of the Hero remains 100% visible and un-dimmed underneath.
      ─────────────────────────────────────────────────────────────────── */}
      <motion.div
        id="hello-identity-panel-wrapper"
        data-qa-panel-wrapper="true"
        initial={{ y: '-100%' }}
        animate={{ y: isTargetVisible ? '0%' : '-100%' }}
        transition={{
          duration: shouldReduceMotion ? 0.35 : SHUTTER_DURATION_SEC,
          ease: EASE_SHUTTER,
        }}
        onAnimationComplete={handleShutterAnimationComplete}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '70svh',
          willChange: 'transform',
          pointerEvents: 'none',
        }}
      >
        {/* ── OFF-WHITE EDITORIAL SHUTTER PANEL (Spec: Exactly 70svh) ── */}
        <div
          className={`relative isolate w-full h-full overflow-hidden flex flex-col bg-off-white text-text-charcoal ${
            panelState === 'resting'
              ? 'invisible'
              : 'visible shadow-[0_20px_50px_rgba(0,0,0,0.22)]'
          }`}
          style={{
            pointerEvents: panelPointerEvents,
          }}
        >
          <FilmGrainOverlay surface="light" />
          {/* Accessible Close Trigger for Screen Readers and QA Harness */}
          <button
            type="button"
            id="hello-close-trigger"
            data-qa-close-trigger="true"
            data-action="close"
            onClick={closeManually}
            className="sr-only"
            aria-label="Close identity shutter"
            tabIndex={isOpen ? 0 : -1}
          >
            Close
          </button>

          {/* ── PANORAMIC ALL-AT-ONCE ABOUT STAGE (Desktop fits without scroll inside 70svh) ── */}
          <div
            ref={scrollContainerRef}
            id="hello-identity-scroll-container"
            data-qa-scroll-container="true"
            aria-hidden={!isOpen}
            tabIndex={isOpen ? 0 : -1}
            className="relative z-10 w-full h-full overflow-y-auto overscroll-contain cursor-default text-text-charcoal focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-text-charcoal"
            style={{
              opacity: isContentVisible ? 1 : 0,
              transition: 'opacity 200ms ease-out',
              pointerEvents: panelPointerEvents,
            }}
          >
            <HelloAboutPanel
              isOpen={isOpen}
              isStageSettledOpen={isStageSettledOpen}
              isContentVisible={isContentVisible}
              shouldReduceMotion={shouldReduceMotion}
              portraitFailed={portraitFailed}
              onPortraitError={() => setPortraitFailed(true)}
            />
          </div>
        </div>

        {/* ── OPTICAL LIQUID-GLASS CURVED-CORNER NOTCH (HELLO) ──
            Replaces the solid docker handle with a compact curved-corner rectangle
            notch powered by SDF Snell's-Law edge refraction (zero blur/glow).
            Travels seamlessly with the 70svh shutter wrapper.
        ─────────────────────────────────────────────────────────────────── */}
        <div
          className="absolute left-1/2 pointer-events-auto z-30"
          style={{
            top: 'calc(100% + 8px)',
            width: 'var(--handle-width)',
            height: 'var(--handle-height)',
            transform: `translate3d(calc(-50% + ${circleMagneticOffset.x}px), ${circleMagneticOffset.y}px, 0)`,
            transition: circleMagneticOffset.x === 0 && circleMagneticOffset.y === 0
              ? 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)'
              : 'none',
          }}
        >
          <button
            ref={triggerRef}
            type="button"
            id="hello-open-trigger"
            data-qa-hello-trigger="true"
            data-qa-shutter-handle="true"
            onClick={handleHandleClick}
            onMouseMove={handleTriggerMouseMove}
            onMouseLeave={handleTriggerMouseLeave}
            aria-label={isOpen ? "Push up identity shutter to close" : "Pull down identity shutter — Parmbeer Singh"}
            aria-expanded={isOpen}
            className="group relative block w-full h-full rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F6F2]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black cursor-pointer"
          >
            <LiquidGlassNotch
              label={isTargetVisible ? 'CLOSE' : 'HELLO'}
              isOpen={isOpen}
              shouldReduceMotion={shouldReduceMotion}
              pointerRatio={notchPointerRatio}
              width={144}
              height={44}
              radius={22}
              bevelWidth={17}
              refractionScale={38}
              chromaticSpread={10}
            />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default WhoHelloIdentitySheet;

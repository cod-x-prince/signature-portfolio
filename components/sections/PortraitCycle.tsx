"use client";

/**
 * PortraitCycle.tsx
 *
 * 60fps direct-DOM portrait stream using Framer Motion's useAnimationFrame.
 * ZERO React re-renders during animation — all transforms and opacity are
 * written directly to DOM elements via refs.
 *
 * Integration with EditorialPrinter:
 * - Direction REVERSED to downward flow (portraits enter from top, exit at bottom)
 * - Accepts `pendingPortrait` ref from parent — consumes portraits produced by the printer
 * - The printer is the SOLE PRODUCER. This component only CONSUMES.
 * - If no pending portrait is available during recycle, the slot is held invisible
 *   until the printer produces the next portrait (no intentional duplicates)
 *
 * Preserved from original:
 * - Direct-DOM transforms (el.style.transform, el.style.opacity)
 * - 5 physical recycled slots
 * - Cubic hermite opacity/scale falloff
 * - Mouse hover pause
 * - Click velocity nudge
 * - Reduced-motion static fallback
 * - Controlled preloading
 */

import React, { useEffect, useRef } from 'react';
import { useMotionValue, useAnimationFrame, useReducedMotion } from 'framer-motion';
import { PORTRAIT_LIST, PORTRAIT_COUNT } from '@/content/portraitData';

// Stage & Geometry Specifications
const ACTIVE_HEIGHT = 420; // Active photograph height (px)
const GAP = 24;            // Vertical spacing gap (px)
const SLOT_PITCH = ACTIVE_HEIGHT + GAP; // 444px slot pitch
const STAGE_HEIGHT = 640;  // Outer stage height (preserved from original)
const VELOCITY = 444 / 12.5; // ~35.52px/sec (1 slot pitch per 12.5 seconds)

interface PortraitCycleProps {
  isRevealed?: boolean;
  /** Ref provided by parent — the printer pushes completed portrait indices here.
   *  PortraitCycle reads and clears this ref when recycling a slot to the top. */
  pendingPortrait?: React.MutableRefObject<number | null>;
}

export const PortraitCycle: React.FC<PortraitCycleProps> = ({
  isRevealed = false,
  pendingPortrait,
}) => {
  const shouldReduceMotion = useReducedMotion();

  // Single continuous physical track position driven via Framer Motion MotionValue
  const rawTrackY = useMotionValue(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const isInViewportRef = useRef(true);

  const isPausedRef = useRef(false);
  const velocityNudgeRef = useRef(1); // Velocity multiplier (1 = normal, >1 = tap nudge)

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isInViewportRef.current = entry.isIntersecting;
      },
      { threshold: 0, rootMargin: '300px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Stable Physical Slot Data Structure:
  // Direction is DOWNWARD — top slots are newest (from printer), bottom slots are oldest.
  // Initial layout: images [2, 1, 0, 9, 8] from top to bottom.
  // Slot at +2*SLOT_PITCH exits immediately → consumes pendingPortrait (pre-populated with 3).
  const slotsRef = useRef<
    Array<{
      id: number;
      offsetY: number;
      imageIndex: number;
      element: HTMLDivElement | null;
      imgElement: HTMLImageElement | null;
      /** True when the slot is recycled to top but no portrait is available yet */
      waitingForPortrait: boolean;
    }>
  >([
    { id: 0, offsetY: -2 * SLOT_PITCH, imageIndex: 2, element: null, imgElement: null, waitingForPortrait: false },
    { id: 1, offsetY: -1 * SLOT_PITCH, imageIndex: 1, element: null, imgElement: null, waitingForPortrait: false },
    { id: 2, offsetY: 0 * SLOT_PITCH,  imageIndex: 0, element: null, imgElement: null, waitingForPortrait: false },
    { id: 3, offsetY: 1 * SLOT_PITCH,  imageIndex: 9, element: null, imgElement: null, waitingForPortrait: false },
    { id: 4, offsetY: 2 * SLOT_PITCH,  imageIndex: 8, element: null, imgElement: null, waitingForPortrait: false },
  ]);

  // Controlled lookahead preloading
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const initialIndices = [0, 1, 2, 3, 8, 9]; // Initial stream + first pending
    initialIndices.forEach((idx) => {
      const img = new Image();
      img.src = PORTRAIT_LIST[idx];
    });
  }, []);

  // Per-frame continuous physical track movement & off-screen slot recycling
  // Direction: DOWNWARD (rawTrackY increases, portraits flow down, exit bottom, recycle to top)
  useAnimationFrame((_time, delta) => {
    if (!isRevealed || shouldReduceMotion || isPausedRef.current || !isInViewportRef.current) return;

    const deltaSeconds = Math.min(delta, 33) / 1000;
    // REVERSED: positive direction (downward flow)
    const currentTrackY = rawTrackY.get() + VELOCITY * velocityNudgeRef.current * deltaSeconds;
    rawTrackY.set(currentTrackY);

    // Decay velocity nudge smoothly back to 1.0
    if (velocityNudgeRef.current > 1) {
      velocityNudgeRef.current = Math.max(1, velocityNudgeRef.current - deltaSeconds * 2);
    }

    // REVERSED: exit threshold is at the BOTTOM of the stage
    const stageBottomBound = STAGE_HEIGHT / 2 + 60;

    slotsRef.current.forEach((slot) => {
      const el = slot.element;
      if (!el) return;

      // 1. Calculate physical screen Y coordinate relative to stage center (Y=0)
      const screenY = slot.offsetY + currentTrackY;

      // 2. Check for waiting slots — assign portrait if one became available
      if (slot.waitingForPortrait && pendingPortrait && pendingPortrait.current !== null) {
        slot.imageIndex = pendingPortrait.current;
        pendingPortrait.current = null;
        slot.waitingForPortrait = false;
        if (slot.imgElement) {
          slot.imgElement.src = PORTRAIT_LIST[slot.imageIndex];
        }
      }

      // 3. Off-Screen Recycling Rule (REVERSED: exits BOTTOM, recycles to TOP)
      if (screenY - ACTIVE_HEIGHT / 2 > stageBottomBound) {
        // Move to top: find the minimum offsetY (topmost slot) and go above it
        const minOffset = Math.min(...slotsRef.current.map((s) => s.offsetY));
        slot.offsetY = minOffset - SLOT_PITCH;

        // CONSUMER MODEL: consume from printer's production queue
        if (pendingPortrait && pendingPortrait.current !== null) {
          slot.imageIndex = pendingPortrait.current;
          pendingPortrait.current = null;
          slot.waitingForPortrait = false;

          if (slot.imgElement) {
            slot.imgElement.src = PORTRAIT_LIST[slot.imageIndex];
          }
        } else {
          // No pending portrait — hold slot invisible until printer produces one
          // This prevents intentional duplicates
          slot.waitingForPortrait = true;
        }

        const newScreenY = slot.offsetY + currentTrackY;
        updateSlotDOM(el, newScreenY, slot.waitingForPortrait);
      } else {
        updateSlotDOM(el, screenY, slot.waitingForPortrait);
      }
    });
  });

  // Helper to update DOM transform, opacity, and scale directly without React re-renders
  const updateSlotDOM = (el: HTMLDivElement, screenY: number, isWaiting: boolean) => {
    if (isWaiting) {
      // Slot is invisible — positioned but waiting for the printer to produce
      el.style.transform = `translate(-50%, calc(-50% + ${screenY}px)) scale(0.95)`;
      el.style.opacity = '0';
      return;
    }

    const distance = Math.abs(screenY);
    const clampedDistance = Math.min(distance, SLOT_PITCH);

    const progress = 1 - clampedDistance / SLOT_PITCH;
    const smoothProgress = progress * progress * (3 - 2 * progress); // Cubic hermite

    const opacity = 0.16 + smoothProgress * (1.00 - 0.16);
    const scale = 0.95 + smoothProgress * (1.00 - 0.95);

    el.style.transform = `translate(-50%, calc(-50% + ${screenY}px)) scale(${scale})`;
    el.style.opacity = opacity.toString();
  };

  const handleMouseEnter = () => {
    isPausedRef.current = true;
  };

  const handleMouseLeave = () => {
    isPausedRef.current = false;
  };

  const handleClick = () => {
    if (!isRevealed || shouldReduceMotion) return;
    velocityNudgeRef.current = 3.5; // Temporarily accelerate drift velocity
  };

  // ── Reduced Motion Fallback ────────────────────────────────────────────

  if (shouldReduceMotion) {
    return (
      <div
        className="relative w-full overflow-hidden flex items-center justify-center"
        style={{ height: STAGE_HEIGHT }}
        aria-label="Parmbeer Singh Living Portrait Installation"
      >
        <div style={{ height: ACTIVE_HEIGHT, width: 'min(100%, 360px)' }}>
          <img
            src={PORTRAIT_LIST[0]}
            alt="Parmbeer Singh"
            width={360}
            height={420}
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    );
  }

  // ── Full Animated Portrait Stream ──────────────────────────────────────

  return (
    <div
      ref={containerRef}
      role="region"
      tabIndex={0}
      aria-label="Parmbeer Singh Living Portrait Installation"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      className="relative w-full overflow-hidden select-none outline-none focus-visible:ring-1 focus-visible:ring-off-white/40"
      style={{ height: STAGE_HEIGHT }}
    >
      {slotsRef.current.map((slot, index) => {
        return (
          <div
            key={`physical-slot-${slot.id}`}
            ref={(node) => {
              slot.element = node;
              if (node) {
                slot.imgElement = node.querySelector('img');
              }
            }}
            className="absolute left-1/2 top-1/2 flex items-center justify-center pointer-events-none"
            style={{
              height: ACTIVE_HEIGHT,
              width: 'min(100%, 360px)',
              transform: `translate(-50%, calc(-50% + ${slot.offsetY}px)) scale(0.95)`,
              opacity: index === 2 ? 1 : 0.16,
            }}
          >
            <img
              src={PORTRAIT_LIST[slot.imageIndex]}
              alt="Parmbeer Singh"
              width={360}
              height={420}
              draggable={false}
              className="block h-full w-full object-cover pointer-events-none"
            />
          </div>
        );
      })}
    </div>
  );
};

export default PortraitCycle;

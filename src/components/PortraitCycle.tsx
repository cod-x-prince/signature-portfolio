import React, { useEffect, useRef } from 'react';
import { useMotionValue, useAnimationFrame, useReducedMotion } from 'framer-motion';

const PORTRAIT_LIST = [
  '/assets/p1.png',
  '/assets/p2.png',
  '/assets/p3.png',
  '/assets/p4.png',
  '/assets/p5.png',
  '/assets/p6.png',
  '/assets/p7.png',
  '/assets/p8.png',
  '/assets/p9.png',
  '/assets/p10.png',
];

// Stage & Geometry Specifications
const ACTIVE_HEIGHT = 420; // Active photograph height (px)
const GAP = 24; // Vertical spacing gap (px)
const SLOT_PITCH = ACTIVE_HEIGHT + GAP; // 444px slot pitch
const STAGE_HEIGHT = 640; // Outer stage height exposing ~100px peeks top and bottom
const VELOCITY = 444 / 12.5; // ~35.52px / sec (1 slot pitch per 12.5 seconds)
const TOTAL_IMAGES = PORTRAIT_LIST.length; // 10 personal photograph assets

interface PortraitCycleProps {
  isRevealed?: boolean;
}

export const PortraitCycle: React.FC<PortraitCycleProps> = ({ isRevealed = false }) => {
  const shouldReduceMotion = useReducedMotion();

  // Single continuous physical track position driven via Framer Motion MotionValue
  const rawTrackY = useMotionValue(0);

  const isPausedRef = useRef(false);
  const velocityNudgeRef = useRef(1); // Velocity multiplier (1 = normal ambient, >1 = tap nudge)

  // Stable Physical Slot Data Structure:
  // Each slot maintains a stable physical identity, physical offsetY, and logical imageIndex.
  const slotsRef = useRef<
    Array<{
      id: number;
      offsetY: number;
      imageIndex: number;
      element: HTMLDivElement | null;
      imgElement: HTMLImageElement | null;
    }>
  >([
    { id: 0, offsetY: -2 * SLOT_PITCH, imageIndex: 8, element: null, imgElement: null }, // P9
    { id: 1, offsetY: -1 * SLOT_PITCH, imageIndex: 9, element: null, imgElement: null }, // P10
    { id: 2, offsetY: 0 * SLOT_PITCH, imageIndex: 0, element: null, imgElement: null },  // P1
    { id: 3, offsetY: 1 * SLOT_PITCH, imageIndex: 1, element: null, imgElement: null },  // P2
    { id: 4, offsetY: 2 * SLOT_PITCH, imageIndex: 2, element: null, imgElement: null },  // P3
  ]);

  // Preload all portrait assets
  useEffect(() => {
    PORTRAIT_LIST.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Per-frame continuous physical track movement & off-screen slot recycling (ZERO React setState)
  useAnimationFrame((_time, delta) => {
    if (!isRevealed || shouldReduceMotion || isPausedRef.current) return;

    const deltaSeconds = delta / 1000;
    const currentTrackY = rawTrackY.get() - VELOCITY * velocityNudgeRef.current * deltaSeconds;
    rawTrackY.set(currentTrackY);

    // Decrypt/decay velocity nudge smoothly back to 1.0
    if (velocityNudgeRef.current > 1) {
      velocityNudgeRef.current = Math.max(1, velocityNudgeRef.current - deltaSeconds * 2);
    }

    // Process physical slots on every frame
    const stageTopBound = -STAGE_HEIGHT / 2 - 60; // Off-screen threshold top

    slotsRef.current.forEach((slot) => {
      const el = slot.element;
      if (!el) return;

      // 1. Calculate physical screen Y coordinate relative to stage center (Y=0)
      const screenY = slot.offsetY + currentTrackY;

      // 2. Off-Screen Recycling Rule:
      // If the entire physical slot has traveled completely above the visible stage boundary,
      // recycle it to the bottom of the slot chain and assign the next logical image index.
      if (screenY + ACTIVE_HEIGHT / 2 < stageTopBound) {
        // Find the maximum offsetY currently in the slot array
        const maxOffset = Math.max(...slotsRef.current.map((s) => s.offsetY));
        slot.offsetY = maxOffset + SLOT_PITCH;

        // Find the maximum imageIndex currently assigned to the lowest slot
        const lowestSlot = slotsRef.current.reduce((prev, curr) =>
          curr.offsetY > prev.offsetY ? curr : prev
        );
        slot.imageIndex = (lowestSlot.imageIndex + 1) % TOTAL_IMAGES;

        if (slot.imgElement) {
          slot.imgElement.src = PORTRAIT_LIST[slot.imageIndex];
        }

        // Recalculate screenY after recycling
        const newScreenY = slot.offsetY + currentTrackY;
        updateSlotDOM(el, newScreenY);
      } else {
        // Continuous position-derived appearance for visible slots
        updateSlotDOM(el, screenY);
      }
    });
  });

  // Helper to update DOM transform, opacity, and scale directly without React re-renders
  const updateSlotDOM = (el: HTMLDivElement, screenY: number) => {
    const distance = Math.abs(screenY);
    const clampedDistance = Math.min(distance, SLOT_PITCH);

    // Continuous position-derived progress: 1 at center (screenY=0), 0 at or beyond SLOT_PITCH
    const progress = 1 - clampedDistance / SLOT_PITCH;
    const smoothProgress = progress * progress * (3 - 2 * progress); // Cubic ease

    const opacity = 0.16 + smoothProgress * (1.00 - 0.16);
    const scale = 0.95 + smoothProgress * (1.00 - 0.95);

    el.style.transform = `translate(-50%, calc(-50% + ${screenY}px)) scale(${scale})`;
    el.style.opacity = opacity.toString();
  };

  // Hover Pause / Resume directly freezing velocity (Zero React re-renders)
  const handleMouseEnter = () => {
    isPausedRef.current = true;
  };

  const handleMouseLeave = () => {
    isPausedRef.current = false;
  };

  // Subtle tap velocity nudge
  const handleClick = () => {
    if (!isRevealed || shouldReduceMotion) return;
    velocityNudgeRef.current = 3.5; // Temporarily accelerate drift velocity
  };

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
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    );
  }

  return (
    <div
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
              draggable={false}
              className="block h-full w-full object-cover pointer-events-none"
            />
          </div>
        );
      })}
    </div>
  );
};

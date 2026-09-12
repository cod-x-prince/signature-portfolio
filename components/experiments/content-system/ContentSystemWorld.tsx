"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CONTENT_SCENES } from './contentSystemData';
import { CHAPTER_ANCHORS_VH } from './types';
import { ContentScene } from './ContentScene';
import { ContentPath } from './ContentPath';

// Heavy cinematic camera rig easing: cubic-bezier(0.76, 0, 0.24, 1), 900ms
const CAMERA_TRANSITION = {
  duration: 0.90,
  ease: [0.76, 0, 0.24, 1] as const,
};

export const ContentSystemWorld: React.FC = () => {
  const [activeScene, setActiveScene] = useState<number>(0);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const totalScenes = CONTENT_SCENES.length;
  const isLockedRef = useRef<boolean>(false);
  const deltaAccumulatorRef = useRef<number>(0);
  const resetDeltaTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  // Commit camera journey to a specific physical scene anchor
  const goToScene = useCallback(
    (targetIndex: number) => {
      if (
        targetIndex < 0 ||
        targetIndex >= totalScenes ||
        targetIndex === activeScene ||
        isLockedRef.current
      ) {
        return;
      }

      isLockedRef.current = true;
      setIsLocked(true);
      setActiveScene(targetIndex);

      // Lock input for camera journey duration (900ms) + 60ms settle
      setTimeout(() => {
        isLockedRef.current = false;
        setIsLocked(false);
        deltaAccumulatorRef.current = 0;
      }, 960);
    },
    [activeScene, totalScenes]
  );

  const handleNext = useCallback(() => {
    if (activeScene < totalScenes - 1) {
      goToScene(activeScene + 1);
    }
  }, [activeScene, totalScenes, goToScene]);

  const handlePrev = useCallback(() => {
    if (activeScene > 0) {
      goToScene(activeScene - 1);
    }
  }, [activeScene, goToScene]);

  // Wheel listener: Intent accumulation with threshold commit
  useEffect(() => {
    const WHEEL_THRESHOLD = 45;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();

      if (isLockedRef.current) return;

      deltaAccumulatorRef.current += e.deltaY;

      if (resetDeltaTimeoutRef.current) {
        clearTimeout(resetDeltaTimeoutRef.current);
      }
      resetDeltaTimeoutRef.current = setTimeout(() => {
        deltaAccumulatorRef.current = 0;
      }, 250);

      if (deltaAccumulatorRef.current > WHEEL_THRESHOLD) {
        deltaAccumulatorRef.current = 0;
        handleNext();
      } else if (deltaAccumulatorRef.current < -WHEEL_THRESHOLD) {
        deltaAccumulatorRef.current = 0;
        handlePrev();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', handleWheel);
      if (resetDeltaTimeoutRef.current) clearTimeout(resetDeltaTimeoutRef.current);
    };
  }, [handleNext, handlePrev]);

  // Keyboard navigation listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        handleNext();
      } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev]);

  // Touch gesture listener
  useEffect(() => {
    const SWIPE_THRESHOLD = 45;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0].clientY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (touchStartYRef.current === null || isLockedRef.current) return;
      const touchEndY = e.changedTouches[0].clientY;
      const deltaY = touchStartYRef.current - touchEndY;
      touchStartYRef.current = null;

      if (deltaY > SWIPE_THRESHOLD) {
        handleNext();
      } else if (deltaY < -SWIPE_THRESHOLD) {
        handlePrev();
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleNext, handlePrev]);

  const targetY = CHAPTER_ANCHORS_VH[activeScene] ?? 0;

  return (
    <main
      className="relative w-full h-screen overflow-hidden bg-[#171717] text-[#F3F1EB] select-none"
      aria-label="Cinematic Vertical Content System World"
    >
      {/* 
        PHYSICAL CAMERA VIEWPORT: 
        The world container (380vh tall) is translated vertically by -targetY (0vh, 95vh, 190vh, 285vh).
        The camera viewport is the 100vh window.
        As the camera translates, the previous scene visibly moves upward out of view while
        the next alternating spatial scene enters from below, sharing the screen during travel.
      */}
      <motion.div
        className="relative w-full h-[380vh] will-change-transform"
        animate={{
          y: `-${targetY}vh`,
        }}
        transition={
          shouldReduceMotion
            ? { duration: 0.2 }
            : {
                y: CAMERA_TRANSITION,
              }
        }
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* World Header Anchor (Lives in Scene 01, leaves viewport as camera descends) */}
        <div className="absolute top-6 md:top-8 lg:top-10 left-6 sm:left-10 lg:left-16 xl:left-24 z-20 font-sans text-xs text-off-white/40 tracking-widest uppercase flex items-center gap-2">
          <span className="font-mono text-off-white/50">04</span>
          <span className="font-mono text-off-white/20">//</span>
          <span>HOW I THINK: THE CONTENT SYSTEM</span>
        </div>

        <div className="absolute top-6 md:top-8 lg:top-10 right-6 sm:right-10 lg:right-16 xl:right-24 z-20 font-mono text-xs text-off-white/40 tracking-widest uppercase hidden sm:inline-block">
          A CLEAR SYSTEM FOR FOUNDERS
        </div>

        {/* Continuous Physical Process Path Spanning Across All Chapters */}
        <ContentPath
          activeScene={activeScene}
          onSelectScene={goToScene}
        />

        {/* The 4 Physical Scenes Anchored along the Vertical World with Alternating Spatial Layouts */}
        {CONTENT_SCENES.map((scene, idx) => (
          <ContentScene
            key={scene.id}
            sceneData={scene}
            index={idx}
            isActive={idx === activeScene}
          />
        ))}
      </motion.div>

      {/* Minimal Fixed Navigation HUD (Subtle Footer Indicators) */}
      <footer className="fixed bottom-6 left-6 sm:left-10 lg:left-16 xl:left-24 right-6 sm:right-10 lg:right-16 xl:right-24 z-30 pointer-events-none flex items-center justify-between font-mono text-[11px] text-off-white/35 uppercase tracking-widest">
        <div className="flex items-center gap-2">
          <span className="text-[#8C8D45] font-semibold">0{activeScene + 1}</span>
          <span className="text-off-white/20">/</span>
          <span>04</span>
          <span className="hidden sm:inline-block text-off-white/25 ml-2">
            • {CONTENT_SCENES[activeScene]?.title}
          </span>
        </div>

        {/* Mobile Navigation Controls */}
        <div className="pointer-events-auto flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={handlePrev}
            disabled={activeScene === 0 || isLocked}
            aria-label="Previous Chapter"
            className={`px-3 py-1.5 rounded-full border text-[10px] transition-colors ${
              activeScene > 0
                ? 'border-line-dark/60 text-off-white/60 hover:text-off-white'
                : 'border-line-dark/20 text-off-white/20'
            }`}
          >
            ↑ PREV
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={activeScene === totalScenes - 1 || isLocked}
            aria-label="Next Chapter"
            className={`px-3 py-1.5 rounded-full border text-[10px] transition-colors ${
              activeScene < totalScenes - 1
                ? 'border-[#8C8D45]/70 text-[#8C8D45] hover:border-[#8C8D45]'
                : 'border-line-dark/20 text-off-white/20'
            }`}
          >
            NEXT ↓
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-4 text-[10px] text-off-white/30">
          <span>SCROLL OR USE ARROW KEYS TO TRAVEL</span>
        </div>
      </footer>
    </main>
  );
};

export default ContentSystemWorld;

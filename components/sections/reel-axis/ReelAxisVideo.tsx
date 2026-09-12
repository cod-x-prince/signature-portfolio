"use client";

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { WorkItem } from '@/content/work';
import type { PlaybackIntent } from './useReelPlaybackController';

interface ReelAxisVideoProps {
  item: WorkItem;
  isActive: boolean;
  mediaRequestId: number;
  desiredPlayback: PlaybackIntent;
  userGestureUnlocked: boolean;
  /** Reel dimensions in px */
  reelWidth: number;
  reelHeight: number;
  /** Left coordinate for the left film stage (px) */
  stageLeft: number;
  /** Vertical center coordinate for the film stage (px) */
  stageCenterY: number;
  /** Pointer events for interaction zone management */
  onPointerEnter: () => void;
  onPointerLeave: () => void;
}

interface SingleCanvasProps {
  item: WorkItem;
  requestId: number;
  desiredPlayback: PlaybackIntent;
  userGestureUnlocked: boolean;
  reelWidth: number;
  reelHeight: number;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
}

const MediaCanvasCard: React.FC<SingleCanvasProps> = ({
  item,
  requestId,
  desiredPlayback,
  userGestureUnlocked,
  reelWidth,
  reelHeight,
  onPointerEnter,
  onPointerLeave,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasError, setHasError] = useState(false);
  const activeRequestIdRef = useRef<number>(requestId);

  // Keep activeRequestIdRef synchronized
  useEffect(() => {
    activeRequestIdRef.current = requestId;
  }, [requestId]);

  // ─── Race-Proof Playback Function ──────────────────────────────────────────
  const requestPlayback = useCallback(
    async (v: HTMLVideoElement, reqId: number) => {
      // 1. Initial Synchronous Guard
      if (reqId !== activeRequestIdRef.current || desiredPlayback !== 'PLAY') {
        return;
      }

      v.currentTime = 0;
      v.muted = !userGestureUnlocked;

      try {
        await v.play();
        // 2. Post-Await Guard: If target changed or playback paused while awaiting Promise
        if (reqId !== activeRequestIdRef.current || desiredPlayback !== 'PLAY') {
          v.pause();
        }
      } catch (err: unknown) {
        // Stale request guard
        if (reqId !== activeRequestIdRef.current || desiredPlayback !== 'PLAY') {
          return;
        }

        // AbortError means play() was legitimately interrupted by pause() -> STOP IMMEDIATELY
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }

        // NotAllowedError / Autoplay rejection -> retry muted once
        if (!v.muted) {
          v.muted = true;
          try {
            await v.play();
            if (reqId !== activeRequestIdRef.current || desiredPlayback !== 'PLAY') {
              v.pause();
            }
          } catch {
            // Autoplay completely blocked by browser environment
          }
        }
      }
    },
    [desiredPlayback, userGestureUnlocked]
  );

  // ─── Playback Intent Responder ─────────────────────────────────────────────
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    if (desiredPlayback === 'PLAY') {
      const currentReq = activeRequestIdRef.current;
      // 240ms arrival gate: canvas enters from left before rolling video
      const playTimer = setTimeout(() => {
        if (activeRequestIdRef.current === currentReq) {
          requestPlayback(v, currentReq);
        }
      }, 240);

      return () => {
        clearTimeout(playTimer);
        v.pause();
        v.currentTime = 0;
      };
    } else {
      v.pause();
    }
  }, [item.id, desiredPlayback, requestPlayback]);

  // Teardown video pipeline on card unmount to free hardware decoder
  useEffect(() => {
    const v = videoRef.current;
    return () => {
      if (v) {
        v.pause();
        v.removeAttribute('src');
        v.load();
      }
    };
  }, []);

  return (
    <motion.div
      key={item.id}
      initial={{ x: '-108%', scaleX: 1.04, scaleY: 0.98, opacity: 0 }}
      animate={{
        x: ['-108%', '1.4%', '0%'],
        scaleX: [1.04, 0.99, 1.0],
        scaleY: [0.98, 1.01, 1.0],
        opacity: [0, 1, 1],
      }}
      exit={{
        x: '-108%',
        scaleX: 1.03,
        scaleY: 0.98,
        opacity: 0,
        transition: { duration: 0.46, ease: [0.76, 0, 0.24, 1] },
      }}
      transition={{
        duration: 0.58,
        times: [0, 0.72, 1],
        ease: ['easeInOut', 'easeOut'],
      }}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className="relative w-full h-full rounded-lg border border-line-dark/70 bg-charcoal-soft shadow-2xl overflow-hidden pointer-events-auto select-none will-change-transform"
    >
      {/* Video Stream or Poster Fallback */}
      {!hasError ? (
        <video
          ref={videoRef}
          src={item.videoUrl}
          poster={item.posterUrl}
          playsInline
          loop
          preload="auto"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <img
          src={item.posterUrl}
          alt={item.title}
          width={reelWidth}
          height={reelHeight}
          className="w-full h-full object-cover"
        />
      )}

      {/* Clean Editorial Metadata Overlay (Zero audio UI buttons) */}
      <div className="absolute bottom-0 left-0 right-0 px-4 pb-4 pt-12 bg-gradient-to-t from-charcoal/95 via-charcoal/50 to-transparent pointer-events-none">
        <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-off-white/45">
          {item.genre}
        </div>
        <h4 className="font-display text-base md:text-[17px] font-semibold tracking-tight text-off-white mt-0.5">
          {item.title}
        </h4>
        <p className="font-sans text-[11px] text-off-white/65 mt-1 leading-relaxed line-clamp-2">
          {item.summary}
        </p>
      </div>
    </motion.div>
  );
};

export const ReelAxisVideo: React.FC<ReelAxisVideoProps> = ({
  item,
  isActive,
  mediaRequestId,
  desiredPlayback,
  userGestureUnlocked,
  reelWidth,
  reelHeight,
  stageLeft,
  stageCenterY,
  onPointerEnter,
  onPointerLeave,
}) => {
  return (
    <>
      {/* Subtle Atmospheric Backdrop Glow (Visible ONLY when actively hovered) */}
      <div
        aria-hidden="true"
        className="absolute pointer-events-none z-10 transition-all duration-700 ease-[0.16,1,0.3,1]"
        style={{
          width: reelWidth * 1.3,
          height: reelHeight * 1.15,
          left: `${stageLeft - reelWidth * 0.15}px`,
          top: `${stageCenterY - (reelHeight * 1.15) / 2}px`,
          opacity: isActive ? 0.08 : 0,
          background: `radial-gradient(circle at center, rgba(241,238,231,0.25) 0%, rgba(21,21,21,0) 70%)`,
          filter: 'blur(28px)',
        }}
      />

      {/* Stationary Viewport Frame (Strictly Clipped) */}
      <div
        className="absolute z-30 overflow-hidden pointer-events-none"
        style={{
          width: `${reelWidth}px`,
          height: `${reelHeight}px`,
          left: `${stageLeft}px`,
          top: `${stageCenterY - reelHeight / 2}px`,
        }}
      >
        {/* Unified Whole-Canvas Object: Mounts & Plays ONLY while actively hovered */}
        <AnimatePresence mode="wait">
          {isActive && item && (
            <MediaCanvasCard
              key={item.id}
              item={item}
              requestId={mediaRequestId}
              desiredPlayback={desiredPlayback}
              userGestureUnlocked={userGestureUnlocked}
              reelWidth={reelWidth}
              reelHeight={reelHeight}
              onPointerEnter={onPointerEnter}
              onPointerLeave={onPointerLeave}
            />
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default ReelAxisVideo;

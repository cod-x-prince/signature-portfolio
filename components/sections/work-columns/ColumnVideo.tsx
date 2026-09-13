"use client";

import React, { useRef, useEffect, useCallback, useState } from "react";
import type { WorkItem } from "@/content/work";
import type { PlaybackIntent } from "../reel-axis/useReelPlaybackController";

interface ColumnVideoProps {
  item: WorkItem;
  mediaRequestId: number;
  desiredPlayback: PlaybackIntent;
  userGestureUnlocked: boolean;
}

export const ColumnVideo: React.FC<ColumnVideoProps> = ({
  item,
  mediaRequestId,
  desiredPlayback,
  userGestureUnlocked,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState<boolean>(false);

  // Store references in refs so async callbacks always read current state
  // and prevent stale-closure bailing during rapid hover switching
  const activeRequestIdRef = useRef<number>(mediaRequestId);
  const desiredPlaybackRef = useRef<PlaybackIntent>(desiredPlayback);
  const userGestureRef = useRef<boolean>(userGestureUnlocked);

  // Keep all refs synchronized every render
  useEffect(() => {
    activeRequestIdRef.current = mediaRequestId;
  }, [mediaRequestId]);

  useEffect(() => {
    desiredPlaybackRef.current = desiredPlayback;
  }, [desiredPlayback]);

  useEffect(() => {
    userGestureRef.current = userGestureUnlocked;
  }, [userGestureUnlocked]);

  // Reset manual pause state on item change
  useEffect(() => {
    setIsManuallyPaused(false);
  }, [item.id]);

  // ─── Race-proof autoplay ─────────────────────────────────────────────────────
  const requestPlayback = useCallback(async (reqId: number) => {
    const v = videoRef.current;
    if (!v) return;
    if (reqId !== activeRequestIdRef.current) return;
    if (desiredPlaybackRef.current !== "PLAY") return;

    // Attempt unmuted if user has gestured, otherwise start muted
    const wantUnmuted = userGestureRef.current;
    v.muted = !wantUnmuted;

    try {
      await v.play();
      if (reqId !== activeRequestIdRef.current || desiredPlaybackRef.current !== "PLAY") {
        v.pause();
        setIsPlaying(false);
        return;
      }
      setIsPlaying(true);
      setIsManuallyPaused(false);
    } catch (err: unknown) {
      if (reqId !== activeRequestIdRef.current) return;
      if (err instanceof DOMException && err.name === "AbortError") return;

      // Browser blocked unmuted autoplay -> immediately fall back to muted
      if (!v.muted) {
        v.muted = true;
        try {
          await v.play();
          if (reqId !== activeRequestIdRef.current || desiredPlaybackRef.current !== "PLAY") {
            v.pause();
            setIsPlaying(false);
            return;
          }
          setIsPlaying(true);
          setIsManuallyPaused(false);
        } catch {
          // Fully blocked by browser policy — poster remains visible
          setIsPlaying(false);
        }
      }
    }
  }, []);

  // ─── Playback intent responder ───────────────────────────────────────────────
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    if (desiredPlayback !== "PLAY") {
      v.pause();
      setIsPlaying(false);
      setIsManuallyPaused(false);
      return;
    }

    const reqId = activeRequestIdRef.current;

    let timerFired = false;
    let canPlayFired = v.readyState >= 3;

    const attempt = () => {
      if (timerFired && canPlayFired) {
        requestPlayback(reqId);
      }
    };

    // 70ms arrival gate: synchronized with column expansion so playback
    // begins smoothly as the panel reaches its reveal arc without visual delay
    const timer = setTimeout(() => {
      timerFired = true;
      attempt();
    }, 70);

    const onCanPlay = () => {
      canPlayFired = true;
      attempt();
    };
    v.addEventListener("canplay", onCanPlay, { once: true });

    return () => {
      clearTimeout(timer);
      v.removeEventListener("canplay", onCanPlay);
      v.pause();
      setIsPlaying(false);
    };
  }, [item.id, desiredPlayback, requestPlayback]);

  // ─── Manual User Play/Pause Control ──────────────────────────────────────────
  const togglePlayPause = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;

    if (v.paused) {
      v.play()
        .then(() => {
          setIsPlaying(true);
          setIsManuallyPaused(false);
        })
        .catch(() => {});
    } else {
      v.pause();
      setIsPlaying(false);
      setIsManuallyPaused(true);
    }
  };

  // ─── Decoder teardown on unmount ─────────────────────────────────────────────
  useEffect(() => {
    return () => {
      const v = videoRef.current;
      if (v) {
        v.pause();
        v.removeAttribute("src");
        v.load();
      }
    };
  }, []);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={togglePlayPause}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          togglePlayPause(e as unknown as React.MouseEvent);
        }
      }}
      aria-label={isPlaying ? `Pause preview for ${item.title}` : `Play preview for ${item.title}`}
      className="relative w-full h-full bg-[#0d0d0d] overflow-hidden select-none cursor-pointer group/player"
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        src={item.videoUrl}
        poster={item.posterUrl}
        playsInline
        loop
        preload="auto"
        onLoadedData={() => setIsLoaded(true)}
        onPlaying={() => {
          setIsLoaded(true);
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        className={`w-full h-full object-cover object-center transition-opacity duration-[380ms] ${
          isLoaded ? "opacity-100" : "opacity-90"
        }`}
        aria-label={`Preview video for ${item.title}`}
      />

      {/* Paused Cinematic Overlay — only shown if user manually paused */}
      {isManuallyPaused && isLoaded && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center transition-opacity duration-200">
          <div className="w-11 h-11 rounded-full border border-[rgba(250,250,250,0.4)] flex items-center justify-center bg-black/70 text-[#FAFAFA] shadow-lg">
            <span className="text-[12px] font-mono ml-0.5">▶</span>
          </div>
        </div>
      )}

      {/* Archival Corner Registration Marks */}
      <span className="absolute top-2 left-2 text-[9px] font-mono text-[#FAFAFA]/25 pointer-events-none leading-none select-none">┌</span>
      <span className="absolute top-2 right-2 text-[9px] font-mono text-[#FAFAFA]/25 pointer-events-none leading-none select-none">┐</span>
      <span className="absolute bottom-2 left-2 text-[9px] font-mono text-[#FAFAFA]/25 pointer-events-none leading-none select-none">└</span>
      <span className="absolute bottom-2 right-2 text-[9px] font-mono text-[#FAFAFA]/25 pointer-events-none leading-none select-none">┘</span>

      {/* Subtle Micro Playback Cue on Hover */}
      <div
        className={`absolute bottom-2.5 right-2.5 z-20 px-2 py-1 bg-black/85 backdrop-blur-sm border border-[rgba(250,250,250,0.22)] font-mono text-[9px] uppercase tracking-[0.2em] text-[#FAFAFA]/80 rounded-[2px] transition-all duration-200 pointer-events-none flex items-center gap-1.5 ${
          isHovered || !isPlaying ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"
        }`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            isPlaying ? "bg-emerald-400/90 animate-pulse" : "bg-[#FAFAFA]/50"
          }`}
        />
        <span>{isPlaying ? "PAUSE" : "PLAY"}</span>
      </div>
    </div>
  );
};

export default ColumnVideo;

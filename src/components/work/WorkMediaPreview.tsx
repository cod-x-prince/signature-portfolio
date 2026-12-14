"use client";

import React, { useRef, useEffect, useCallback, useState } from "react";
import type { FormattedWorkItem } from "./workAdapter";
import type { PlaybackIntent } from "./useWorkAccordion";
import { VideoWatermarkOverlay } from "@/components/shared/VideoWatermarkOverlay";
import { useSignedMediaUrl } from "@/hooks/useSignedMediaUrl";

interface WorkMediaPreviewProps {
  item: FormattedWorkItem;
  mediaRequestId: number;
  desiredPlayback: PlaybackIntent;
  userGestureUnlocked: boolean;
}

export const WorkMediaPreview: React.FC<WorkMediaPreviewProps> = ({
  item,
  mediaRequestId,
  desiredPlayback,
  userGestureUnlocked,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const { signedUrl, refresh } = useSignedMediaUrl(item.videoUrl, { enabled: true });
  const retriedTokenRef = useRef<boolean>(false);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [pausedItemId, setPausedItemId] = useState<string | null>(null);
  const isManuallyPaused = pausedItemId === item.id;

  const activeRequestIdRef = useRef<number>(mediaRequestId);
  const desiredPlaybackRef = useRef<PlaybackIntent>(desiredPlayback);
  const userGestureRef = useRef<boolean>(userGestureUnlocked);

  useEffect(() => {
    activeRequestIdRef.current = mediaRequestId;
  }, [mediaRequestId]);

  useEffect(() => {
    desiredPlaybackRef.current = desiredPlayback;
  }, [desiredPlayback]);

  useEffect(() => {
    userGestureRef.current = userGestureUnlocked;
  }, [userGestureUnlocked]);

  // Autoplay handler with fallback
  const requestPlayback = useCallback(async (reqId: number) => {
    const v = videoRef.current;
    if (!v) return;
    if (reqId !== activeRequestIdRef.current) return;
    if (desiredPlaybackRef.current !== "PLAY") return;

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
      setPausedItemId(null);
    } catch (err: unknown) {
      if (reqId !== activeRequestIdRef.current) return;
      if (err instanceof DOMException && err.name === "AbortError") return;

      // Autoplay unmuted was blocked by browser policy -> fall back to muted immediately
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
          setPausedItemId(null);
        } catch {
          setIsPlaying(false);
        }
      }
    }
  }, []);

  // Playback gate: 70ms synchronized with column expansion
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !signedUrl) return;

    if (desiredPlayback !== "PLAY") {
      v.pause();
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
    };
  }, [item.id, signedUrl, desiredPlayback, requestPlayback]);

  useEffect(() => {
    retriedTokenRef.current = false;
  }, [item.id]);

  // Manual Play/Pause Control
  const togglePlayPause = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;

    if (v.paused) {
      v.play()
        .then(() => {
          setIsPlaying(true);
          setPausedItemId(null);
        })
        .catch(() => {});
    } else {
      v.pause();
      setIsPlaying(false);
      setPausedItemId(item.id);
    }
  };

  // Safe decoder cleanup on unmount
  useEffect(() => {
    const v = videoRef.current;
    return () => {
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
      onContextMenu={(e) => e.preventDefault()}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          togglePlayPause(e as unknown as React.MouseEvent);
        }
      }}
      aria-label={isPlaying ? `Pause preview for ${item.title}` : `Play preview for ${item.title}`}
      className="relative w-full h-full bg-[#111111] border border-[rgba(21,21,21,0.16)] overflow-hidden select-none cursor-pointer group/player shadow-sm"
    >
      {/* 9:16 Video Canvas */}
      <video
        ref={videoRef}
        src={signedUrl}
        poster={item.posterUrl}
        playsInline
        loop
        preload="metadata"
        controlsList="nodownload"
        disablePictureInPicture
        onContextMenu={(e) => e.preventDefault()}
        onError={() => {
          if (!retriedTokenRef.current) {
            retriedTokenRef.current = true;
            refresh();
          }
        }}
        onLoadedData={() => setIsLoaded(true)}
        onPlaying={() => {
          setIsLoaded(true);
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        className={`w-full h-full object-cover object-center transition-opacity duration-300 ${
          isLoaded ? "opacity-100" : "opacity-90"
        }`}
        aria-label={`Preview video for ${item.title}`}
      />

      {/* Manual Paused Overlay */}
      {isManuallyPaused && isLoaded && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center transition-opacity duration-200">
          <div className="w-10 h-10 rounded-full border border-white/40 flex items-center justify-center bg-black/75 text-white shadow-md">
            <span className="text-[11px] font-mono ml-0.5">▶</span>
          </div>
        </div>
      )}

      {/* Archival Corner Marks */}
      <span className="absolute top-1.5 left-1.5 text-[8px] font-mono text-white/30 pointer-events-none leading-none select-none">┌</span>
      <span className="absolute top-1.5 right-1.5 text-[8px] font-mono text-white/30 pointer-events-none leading-none select-none">┐</span>
      <span className="absolute bottom-1.5 left-1.5 text-[8px] font-mono text-white/30 pointer-events-none leading-none select-none">└</span>
      <span className="absolute bottom-1.5 right-1.5 text-[8px] font-mono text-white/30 pointer-events-none leading-none select-none">┘</span>

      {/* Live non-interactive watermark */}
      <VideoWatermarkOverlay className="bottom-2.5 right-3 z-[15]" />

      {/* Micro Status Cue on Hover */}
      <div
        className={`absolute bottom-8 right-3 z-20 px-1.5 py-0.5 bg-black/80 backdrop-blur-sm border border-white/20 font-mono text-[8px] uppercase tracking-[0.2em] text-white/80 rounded-[2px] transition-all duration-200 pointer-events-none flex items-center gap-1 ${
          isHovered || !isPlaying ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"
        }`}
      >
        <span
          className={`w-1 h-1 rounded-full ${
            isPlaying ? "bg-emerald-400 animate-pulse" : "bg-white/40"
          }`}
        />
        <span>{isPlaying ? "PAUSE" : "PLAY"}</span>
      </div>
    </div>
  );
};

export default WorkMediaPreview;

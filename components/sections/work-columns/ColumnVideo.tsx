"use client";

import React, { useRef, useEffect, useCallback } from "react";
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
  const activeRequestIdRef = useRef<number>(mediaRequestId);

  // Keep request ID ref in sync
  useEffect(() => {
    activeRequestIdRef.current = mediaRequestId;
  }, [mediaRequestId]);

  // Race-proof playback
  const requestPlayback = useCallback(
    async (v: HTMLVideoElement, reqId: number) => {
      if (reqId !== activeRequestIdRef.current || desiredPlayback !== "PLAY") return;

      v.currentTime = 0;
      v.muted = !userGestureUnlocked;

      try {
        await v.play();
        if (reqId !== activeRequestIdRef.current || desiredPlayback !== "PLAY") {
          v.pause();
        }
      } catch (err: unknown) {
        if (reqId !== activeRequestIdRef.current || desiredPlayback !== "PLAY") return;
        if (err instanceof DOMException && err.name === "AbortError") return;

        // Retry muted if unmuted autoplay was blocked
        if (!v.muted) {
          v.muted = true;
          try {
            await v.play();
            if (reqId !== activeRequestIdRef.current || desiredPlayback !== "PLAY") {
              v.pause();
            }
          } catch {
            // Fully blocked by browser — poster visible
          }
        }
      }
    },
    [desiredPlayback, userGestureUnlocked]
  );

  // Playback intent responder
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    if (desiredPlayback === "PLAY") {
      const currentReq = activeRequestIdRef.current;
      // 240ms arrival gate: column opens before video rolls
      const timer = setTimeout(() => {
        if (activeRequestIdRef.current === currentReq) {
          requestPlayback(v, currentReq);
        }
      }, 240);

      return () => {
        clearTimeout(timer);
        v.pause();
        v.currentTime = 0;
      };
    } else {
      v.pause();
    }
  }, [item.id, desiredPlayback, requestPlayback]);

  // Teardown on unmount — free hardware decoder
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
    <video
      ref={videoRef}
      src={item.videoUrl}
      poster={item.posterUrl}
      playsInline
      loop
      preload="auto"
      className="w-full h-full object-cover"
      aria-label={`Preview video for ${item.title}`}
    />
  );
};

export default ColumnVideo;

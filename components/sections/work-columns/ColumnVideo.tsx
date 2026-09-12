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

  // Store references in refs so async callbacks always read current state
  // and prevent stale-closure bailing during fast re-renders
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

  // ─── Race-proof autoplay ─────────────────────────────────────────────────────
  //
  // Strategy:
  //   1. Attempt unmuted only if user gesture was established, otherwise muted.
  //   2. If browser policy rejects unmuted autoplay, immediately fall back to muted.
  //   3. Never call play() more than once per request lifecycle.
  //   4. Read playback intent from ref to avoid stale-value bailing.
  //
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

      // Post-await guard: did user move away while we were awaiting?
      if (reqId !== activeRequestIdRef.current || desiredPlaybackRef.current !== "PLAY") {
        v.pause();
        return;
      }
    } catch (err: unknown) {
      // Token is stale — a newer request superseded this one
      if (reqId !== activeRequestIdRef.current) return;

      // play() was legitimately interrupted by pause() — stop, don't retry
      if (err instanceof DOMException && err.name === "AbortError") return;

      // NotAllowedError: browser blocked unmuted autoplay -> immediately fall back to muted
      if (!v.muted) {
        v.muted = true;
        try {
          await v.play();
          if (reqId !== activeRequestIdRef.current || desiredPlaybackRef.current !== "PLAY") {
            v.pause();
          }
        } catch {
          // Fully blocked by browser policy — poster remains visible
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
      return;
    }

    const reqId = activeRequestIdRef.current;

    let timerFired = false;
    let canPlayFired = v.readyState >= 3; // HAVE_FUTURE_DATA — already buffered

    const attempt = () => {
      if (timerFired && canPlayFired) {
        requestPlayback(reqId);
      }
    };

    // 110ms arrival gate: coordinates video start directly with column expansion
    const timer = setTimeout(() => {
      timerFired = true;
      attempt();
    }, 110);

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
  }, [item.id, desiredPlayback, requestPlayback]);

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
    <div className="relative w-full h-full bg-[#0d0d0d] overflow-hidden select-none">
      <video
        ref={videoRef}
        src={item.videoUrl}
        poster={item.posterUrl}
        playsInline
        loop
        preload="auto"
        onLoadedData={() => setIsLoaded(true)}
        onPlaying={() => setIsLoaded(true)}
        className={`w-full h-full object-cover object-center transition-opacity duration-300 ${
          isLoaded ? "opacity-100" : "opacity-90"
        }`}
        aria-label={`Preview video for ${item.title}`}
      />
    </div>
  );
};

export default ColumnVideo;

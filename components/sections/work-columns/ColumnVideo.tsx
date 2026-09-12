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
  const [isMuted, setIsMuted] = useState<boolean>(true);

  // Store both values in refs so async callbacks always read current state
  // (avoids stale-closure bugs where callbacks capture outdated values)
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
  //   1. Always attempt unmuted only if user has gestured, otherwise start muted.
  //   2. If unmuted autoplay is rejected by browser policy, fall back to muted cleanly.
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
    setIsMuted(v.muted);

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

      // NotAllowedError: browser blocked unmuted autoplay (hover ≠ user activation).
      // Fall back to muted — video should STILL preview automatically.
      if (!v.muted) {
        v.muted = true;
        setIsMuted(true);
        try {
          await v.play();
          if (reqId !== activeRequestIdRef.current || desiredPlaybackRef.current !== "PLAY") {
            v.pause();
          }
        } catch {
          // Fully blocked even muted — poster shows as fallback; not a code failure
        }
      }
    }
  }, []); // stable — reads only refs, never stale closure values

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

    // 200ms arrival gate: let the column open before video rolls
    const timer = setTimeout(() => {
      timerFired = true;
      attempt();
    }, 200);

    // If video isn't buffered yet, wait for canplay — avoids NotSupportedError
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

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    const nextMuted = !v.muted;
    v.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted) {
      v.play().catch(() => {});
    }
  };

  return (
    <div className="relative w-full h-full group/video select-none">
      <video
        ref={videoRef}
        src={item.videoUrl}
        poster={item.posterUrl}
        playsInline
        loop
        preload="auto"
        className="w-full h-full object-cover object-center"
        aria-label={`Preview video for ${item.title}`}
      />

      {/* Subtle Editorial Sound Control */}
      <button
        type="button"
        onClick={toggleSound}
        aria-label={isMuted ? "Unmute video audio" : "Mute video audio"}
        className="absolute top-2.5 right-2.5 z-20 px-2 py-1 bg-black/75 backdrop-blur-sm border border-[rgba(241,238,231,0.2)] font-mono text-[9px] uppercase tracking-wider text-[#FAFAFA]/80 hover:text-[#FAFAFA] hover:border-[rgba(241,238,231,0.5)] transition-all rounded-[2px] flex items-center gap-1.5 cursor-pointer"
      >
        <span
          className={`w-1.5 h-1.5 rounded-full transition-colors ${
            isMuted ? "bg-[#FAFAFA]/40" : "bg-[#FAFAFA]"
          }`}
        />
        <span>{isMuted ? "MUTE" : "AUDIO"}</span>
      </button>
    </div>
  );
};

export default ColumnVideo;

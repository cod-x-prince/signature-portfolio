"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { adaptedPortfolioWork, type FormattedWorkItem } from '@/components/work/workAdapter';
import { VideoWatermarkOverlay } from '@/components/shared/VideoWatermarkOverlay';
import { useSignedMediaUrl } from '@/hooks/useSignedMediaUrl';

interface ActiveReelPlayerProps {
  item: FormattedWorkItem;
  onClose: () => void;
}

/**
 * Mounts strictly when a visitor explicitly clicks a reel card.
 * Fetches a short-lived HMAC-SHA256 token only for the active reel and retries once on expiry/error.
 */
const ActiveReelPlayer: React.FC<ActiveReelPlayerProps> = ({ item, onClose }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const retriedTokenRef = useRef(false);
  const { signedUrl, isLoading, error, refresh } = useSignedMediaUrl(item.videoUrl, {
    enabled: true,
  });

  useEffect(() => {
    retriedTokenRef.current = false;
  }, [item.id]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !signedUrl) return;
    v.play().catch(() => {
      // Autoplay with audio may be blocked on strict browsers; native controls stay visible.
    });
  }, [signedUrl]);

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
    <div
      onContextMenu={(e) => e.preventDefault()}
      className="relative w-full h-full bg-[#111111]"
    >
      <video
        ref={videoRef}
        src={signedUrl}
        poster={item.posterUrl}
        controls
        playsInline
        autoPlay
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
        className="w-full h-full object-cover object-center"
        aria-label={`Playing ${item.title}`}
      />

      <VideoWatermarkOverlay className="bottom-12 right-3 z-[15]" />

      <button
        type="button"
        onClick={onClose}
        aria-label={`Close ${item.title} player`}
        className="absolute top-2.5 right-2.5 z-20 px-2.5 py-1 rounded-full bg-black/75 border border-white/25 backdrop-blur-sm font-mono text-[10px] tracking-[0.14em] uppercase text-[#F1EEE7] hover:bg-black cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
      >
        Close ✕
      </button>

      {isLoading && !signedUrl && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/35"
        >
          <span className="px-3 py-1.5 rounded-full bg-black/80 border border-white/20 font-mono text-[10px] tracking-[0.16em] uppercase text-[#F1EEE7]">
            Loading stream…
          </span>
        </div>
      )}

      {error && !signedUrl && (
        <div
          role="alert"
          className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 p-4 bg-black/80 text-center"
        >
          <p className="font-sans text-xs text-[#F1EEE7]/85 max-w-[24ch]">
            Unable to start playback right now.
          </p>
          <button
            type="button"
            onClick={() => {
              retriedTokenRef.current = false;
              refresh();
            }}
            className="px-3.5 py-1.5 rounded-full bg-[#F1EEE7] text-[#111111] font-mono text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-white cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}
    </div>
  );
};

/**
 * Lightweight, zero-animation-library reel grid for `/shortfolio`.
 * - Zero eager calls to `/api/media-token` or `/api/media` on mount.
 * - Strictly one active video player at a time.
 * - Explicit `aspect-[9/16]` media containers prevent CLS.
 */
export const ShortfolioReelGrid: React.FC = () => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeFrameRef = useRef<HTMLDivElement | null>(null);

  const handleClose = useCallback(() => {
    setActiveId(null);
  }, []);

  useEffect(() => {
    if (!activeId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeId]);

  // Auto-stop playback as soon as the active reel scrolls out of the viewport
  useEffect(() => {
    if (!activeId || typeof IntersectionObserver === 'undefined') return;
    const el = activeFrameRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (!entry.isIntersecting || entry.intersectionRatio < 0.15) {
          const videoEl = el.querySelector('video');
          if (videoEl) {
            videoEl.pause();
            videoEl.currentTime = 0;
          }
          setActiveId(null);
        }
      },
      { threshold: [0, 0.15] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [activeId]);

  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-5 xl:gap-6"
      role="region"
      aria-label="Selected edits reel grid"
    >
      {adaptedPortfolioWork.map((item, idx) => {
        const isActive = activeId === item.id;
        const cardNumber = String(item.index + 1).padStart(2, '0');
        const total = adaptedPortfolioWork.length;
        const isFiveCardSecondRowFirst = total === 5 && idx === 3;
        const isFiveCardSecondRowSecond = total === 5 && idx === 4;
        const placementClass = isFiveCardSecondRowFirst
          ? 'lg:col-span-2 lg:col-start-2'
          : isFiveCardSecondRowSecond
            ? 'sm:col-span-2 sm:w-[calc(50%-0.625rem)] sm:mx-auto lg:w-auto lg:mx-0 lg:col-span-2 lg:col-start-4'
            : 'lg:col-span-2';

        return (
          <article
            key={item.id}
            className={`flex flex-col border transition-colors duration-200 ${placementClass} ${
              isActive
                ? 'border-[#151515] bg-[#FFFFFF] shadow-[0_14px_40px_rgba(0,0,0,0.08)]'
                : 'border-[rgba(21,21,21,0.14)] bg-[#FFFFFF]/70 hover:border-[rgba(21,21,21,0.4)] hover:bg-[#FFFFFF]'
            }`}
          >
            {/* Explicit 9:16 frame prevents CLS across poster <-> video swap */}
            <div
              ref={isActive ? activeFrameRef : undefined}
              className="relative w-full aspect-[9/16] bg-[#111111] overflow-hidden border-b border-[rgba(21,21,21,0.12)]"
            >
              {isActive ? (
                <ActiveReelPlayer item={item} onClose={handleClose} />
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  onContextMenu={(e) => e.preventDefault()}
                  aria-label={`Play ${item.title} reel`}
                  className="group relative block w-full h-full text-left cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FAF9F6]"
                >
                  <img
                    src={item.posterUrl}
                    alt={`${item.title} — ${item.subtitle}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                  />

                  {/* Subtle dark gradient scrim for legibility */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/25"
                  />

                  {/* Archival corner ticks matching WorkMediaPreview */}
                  <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 text-[9px] font-mono text-white/45 leading-none select-none">┌</span>
                  <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 text-[9px] font-mono text-white/45 leading-none select-none">┐</span>
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 text-[9px] font-mono text-white/45 leading-none select-none">└</span>
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 text-[9px] font-mono text-white/45 leading-none select-none">┘</span>

                  <span
                    aria-hidden="true"
                    className="absolute top-3 left-3.5 px-1.5 py-0.5 bg-black/55 backdrop-blur-sm border border-white/15 font-mono text-[10px] tracking-[0.16em] text-[#F1EEE7] tabular-nums"
                  >
                    {cardNumber}
                  </span>

                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/70 border border-white/35 backdrop-blur-sm font-mono text-[10px] tracking-[0.16em] uppercase text-[#F1EEE7] transition-colors duration-200 group-hover:bg-[#FAF9F6] group-hover:text-[#151515] group-hover:border-[#FAF9F6]">
                      <span aria-hidden="true">▶</span>
                      <span>Play Reel</span>
                    </span>
                  </div>

                  <VideoWatermarkOverlay className="bottom-2.5 right-3 z-[15]" />
                </button>
              )}
            </div>

            {/* Scannable editorial metadata */}
            <div className="flex flex-1 flex-col justify-between gap-3 p-4">
              <div className="space-y-1">
                <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#151515]/55">
                  {item.platform} · {item.niche}
                </p>
                <h3 className="font-display font-semibold text-lg uppercase tracking-tight leading-tight text-[#151515]">
                  {item.titleUppercase}
                </h3>
                <p className="font-sans text-[12.5px] leading-[1.45] text-[#151515]/75 pt-0.5">
                  {item.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-[rgba(21,21,21,0.1)] space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#151515]/50 shrink-0 pt-0.5">
                    Role
                  </span>
                  <span className="font-sans text-[12px] font-medium text-[#151515] text-right leading-snug">
                    {item.whatIDid}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#151515]/50 shrink-0 pt-0.5">
                    Result
                  </span>
                  <span className="font-sans text-[12px] font-medium text-[#151515] text-right leading-snug">
                    {item.result}
                  </span>
                </div>

                {!isActive && (
                  <button
                    type="button"
                    onClick={() => setActiveId(item.id)}
                    className="mt-2 w-full py-2 px-3 rounded-full border border-[rgba(21,21,21,0.2)] hover:border-[#151515] hover:bg-[#151515] hover:text-[#FAF9F6] font-mono text-[10px] tracking-[0.15em] uppercase text-[#151515] transition-colors cursor-pointer"
                  >
                    Watch Edit ▶
                  </button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};

export default ShortfolioReelGrid;

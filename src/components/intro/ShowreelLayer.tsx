'use client';

import React, { useEffect, useRef, useState } from 'react';
import { VideoWatermarkOverlay } from '@/components/shared/VideoWatermarkOverlay';
import { useSignedMediaUrl } from '@/hooks/useSignedMediaUrl';

export interface ShowreelLayerProps {
  videoRef: React.Ref<HTMLVideoElement>;
  videoSrc?: string;
  posterSrc?: string;
  isMuted?: boolean;
  onCanPlay?: () => void;
  onLoadedData?: () => void;
  onError?: (errorMessage: string) => void;
  onEnded?: () => void;
  className?: string;
}

export function ShowreelLayer({
  videoRef,
  videoSrc = '/showreel.mp4',
  // Dedicated showreel poster at public/showreel-poster.webp (recommended 1920x1080)
  posterSrc = '/showreel-poster.webp',
  isMuted = false,
  onCanPlay,
  onLoadedData,
  onError,
  onEnded,
  className = '',
}: ShowreelLayerProps) {
  const [mediaError, setMediaError] = useState<{ src: string; message: string } | null>(null);
  const { signedUrl, error: tokenError, refresh } = useSignedMediaUrl(videoSrc, {
    enabled: Boolean(videoSrc),
  });
  const retriedTokenRef = useRef<{ src: string; retried: boolean }>({
    src: videoSrc,
    retried: false,
  });

  useEffect(() => {
    retriedTokenRef.current = { src: videoSrc, retried: false };
  }, [videoSrc]);

  const activeMediaError =
    mediaError && mediaError.src === videoSrc ? mediaError.message : null;
  const displayError = tokenError || activeMediaError;
  const hasMediaError = Boolean(displayError);

  useEffect(() => {
    if (tokenError) {
      onError?.(tokenError);
    }
  }, [tokenError, onError]);

  const handleVideoError = (e: React.SyntheticEvent<HTMLVideoElement, Event>) => {
    if (!retriedTokenRef.current.retried) {
      retriedTokenRef.current.retried = true;
      refresh();
      return;
    }
    const video = e.currentTarget;
    let message = 'Unable to load showreel media.';
    if (video.error) {
      switch (video.error.code) {
        case MediaError.MEDIA_ERR_ABORTED:
          message = 'Media playback was aborted by the user.';
          break;
        case MediaError.MEDIA_ERR_NETWORK:
          message = 'A network error occurred while loading the video.';
          break;
        case MediaError.MEDIA_ERR_DECODE:
          message = 'The video playback was aborted due to a corruption problem.';
          break;
        case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
          message = 'The showreel format is not supported or source is missing.';
          break;
        default:
          message = video.error.message || message;
      }
    }
    setMediaError({ src: videoSrc, message });
    onError?.(message);
  };

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className={`absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden bg-[#09090C] ${className}`}
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        paddingLeft: 'env(safe-area-inset-left, 0px)',
      }}
      aria-hidden="true"
    >
      {/* Background radial gradient to prevent raw black flash */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(30, 30, 30, 0.6) 0%, rgba(17, 17, 17, 1) 100%)',
        }}
      />

      {/* Video element */}
      <video
        ref={videoRef}
        src={signedUrl}
        poster={posterSrc}
        preload="metadata"
        playsInline
        muted={isMuted}
        controlsList="nodownload"
        disablePictureInPicture
        onContextMenu={(e) => e.preventDefault()}
        onLoadedData={onLoadedData}
        onCanPlay={onCanPlay}
        onError={handleVideoError}
        onEnded={onEnded}
        tabIndex={-1}
        className="relative w-full h-full max-w-full max-h-full object-contain md:object-cover z-[1] select-none pointer-events-none"
        style={{
          opacity: 1,
        }}
      />

      <VideoWatermarkOverlay className="bottom-3 right-3 sm:bottom-4 sm:right-4 z-[2]" />

      {/* Missing or Failed Media Fallback banner */}
      {hasMediaError && (
        <div
          role="alert"
          className="absolute bottom-16 left-6 right-6 md:left-12 md:right-auto md:max-w-md p-4 bg-charcoal-card border border-white/10 rounded-sm z-10 backdrop-blur-md shadow-2xl"
        >
          <div className="flex items-start gap-3">
            <span className="text-[#E50914] text-xs font-mono font-semibold tracking-wider uppercase mt-0.5">
              [MEDIA ALERT]
            </span>
            <div className="space-y-1">
              <p className="text-xs text-warm-white font-sans leading-relaxed">
                {displayError || 'Showreel video asset could not be loaded.'}
              </p>
              <p className="text-[11px] text-warm-white/60 font-mono">
                Source: {videoSrc}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

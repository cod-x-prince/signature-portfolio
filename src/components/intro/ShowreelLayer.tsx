'use client';

import React, { useState } from 'react';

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
  posterSrc = '/v-poster.jpg',
  isMuted = false,
  onCanPlay,
  onLoadedData,
  onError,
  onEnded,
  className = '',
}: ShowreelLayerProps) {
  const [hasMediaError, setHasMediaError] = useState(false);
  const [mediaErrorMessage, setMediaErrorMessage] = useState<string | null>(null);

  const handleVideoError = (e: React.SyntheticEvent<HTMLVideoElement, Event>) => {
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
    setHasMediaError(true);
    setMediaErrorMessage(message);
    onError?.(message);
  };

  return (
    <div
      className={`absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden bg-[#111111] ${className}`}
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
        src={videoSrc}
        poster={posterSrc}
        preload="metadata"
        playsInline
        muted={isMuted}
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
                {mediaErrorMessage || 'Showreel video asset could not be loaded.'}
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

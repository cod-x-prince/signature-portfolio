'use client';

import React from 'react';

export interface VideoWatermarkOverlayProps {
  /** Extra Tailwind positioning classes (defaults to bottom-right inside frame). */
  className?: string;
}

/**
 * Non-interactive live watermark overlay rendered inside active video containers.
 */
export const VideoWatermarkOverlay: React.FC<VideoWatermarkOverlayProps> = ({
  className = 'bottom-2.5 right-3',
}) => {
  return (
    <div
      aria-hidden="true"
      data-testid="video-watermark-overlay"
      className={`pointer-events-none select-none absolute z-[15] px-2 py-0.5 rounded-[2px] bg-black/25 backdrop-blur-[1px] font-mono text-[10px] tracking-[0.14em] text-white/45 drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] ${className}`}
    >
      © parmbeer.cv
    </div>
  );
};

export default VideoWatermarkOverlay;

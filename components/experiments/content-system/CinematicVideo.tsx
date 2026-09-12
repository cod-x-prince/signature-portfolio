"use client";

import React, { useRef, useEffect } from 'react';
import type { ContentMediaConfig } from './types';

interface CinematicVideoProps {
  media: ContentMediaConfig;
  num: string;
  title: string;
  isActive: boolean;
  className?: string;
}

export const CinematicVideo: React.FC<CinematicVideoProps> = ({
  media,
  num,
  title,
  isActive,
  className = '',
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Playback lifecycle: only play when camera is centered on this scene
  useEffect(() => {
    if (!videoRef.current || media.type !== 'video') return;
    if (isActive) {
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
    }
  }, [isActive, media.type]);

  return (
    <div
      className={`relative w-full select-none ${className}`}
      aria-label={`Cinematic Screen for Scene ${num}: ${title}`}
    >
      {/* 16:9 Cinematic Video Frame Object */}
      <div className="relative w-full aspect-[16/9] overflow-hidden rounded-sm border border-off-white/[0.08] bg-gradient-to-b from-[#151515] to-[#0D0D0D] shadow-[0_24px_50px_-12px_rgba(0,0,0,0.85)]">
        {/* Subtle Film Grain Texture */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#F1EEE7 1px, transparent 1px)`,
            backgroundSize: '16px 16px',
          }}
        />

        {/* Optical Corner Crop Marks */}
        <div className="absolute top-3 left-3 text-xs font-mono text-off-white/20 select-none pointer-events-none leading-none">
          ⌜
        </div>
        <div className="absolute top-3 right-3 text-xs font-mono text-off-white/20 select-none pointer-events-none leading-none">
          ⌝
        </div>
        <div className="absolute bottom-3 left-3 text-xs font-mono text-off-white/20 select-none pointer-events-none leading-none">
          ⌞
        </div>
        <div className="absolute bottom-3 right-3 text-xs font-mono text-off-white/20 select-none pointer-events-none leading-none">
          ⌟
        </div>

        {/* Media Content: Real Video or High-Craft Cinematic Placeholder */}
        {media.type === 'video' && media.src ? (
          <video
            ref={videoRef}
            src={media.src}
            poster={media.poster}
            muted
            loop
            playsInline
            className="absolute inset-0 w-full h-full object-cover z-0"
          />
        ) : (
          /* High-Craft Minimal Cinematic Screen */
          <div className="relative z-10 w-full h-full flex flex-col justify-between p-5 sm:p-6 pointer-events-none">
            {/* Top Frame Status */}
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-off-white/40">
                0{num} // FILM FRAME
              </span>
              <span className="font-mono text-[9px] uppercase tracking-widest text-off-white/25">
                4K MASTER
              </span>
            </div>

            {/* Central Optical Composition */}
            <div className="relative flex flex-col items-center justify-center my-auto">
              {/* Center Crosshair Target */}
              <div className="relative w-10 h-10 flex items-center justify-center mb-3">
                <div className="absolute inset-0 rounded-full border border-off-white/10" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#8C8D45] shadow-[0_0_8px_rgba(140,141,69,0.7)]" />
                <div className="absolute top-0 w-[1px] h-2 bg-off-white/20" />
                <div className="absolute bottom-0 w-[1px] h-2 bg-off-white/20" />
                <div className="absolute left-0 h-[1px] w-2 bg-off-white/20" />
                <div className="absolute right-0 h-[1px] w-2 bg-off-white/20" />
              </div>

              <div className="font-display text-xl sm:text-2xl font-bold tracking-[0.12em] text-off-white/90 text-center uppercase">
                {title}
              </div>
              <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8C8D45] mt-1 font-medium">
                {media.accentWord || 'CINEMATIC SEQUENCE'}
              </div>
            </div>

            {/* Bottom Technical Frame Bar */}
            <div className="flex items-center justify-between font-mono text-[9px] text-off-white/30">
              <span className="tracking-wider">24 FPS</span>
              <span className="tracking-widest uppercase">CHAPTER {num} OF 04</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CinematicVideo;

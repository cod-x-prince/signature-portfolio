'use client';

import React, { useEffect, useRef } from 'react';

interface AudioRecoveryModalProps {
  onRetryWithAudio: () => void;
  onContinueMuted: () => void;
}

export const AudioRecoveryModal: React.FC<AudioRecoveryModalProps> = ({
  onRetryWithAudio,
  onContinueMuted,
}) => {
  const primaryButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Focus primary retry button on mount for keyboard accessibility
    primaryButtonRef.current?.focus();
  }, []);

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="audio-recovery-title"
      aria-describedby="audio-recovery-desc"
      className="absolute inset-0 z-[120] flex items-center justify-center bg-[#111111]/85 backdrop-blur-md p-6"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#F7F6F2]/15 bg-[#181818] p-8 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#F7F6F2]/20 bg-[#F7F6F2]/5">
          <svg
            className="h-5 w-5 text-[#F7F6F2]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.757 3.63 8.25 4.51 8.25H6.75z"
            />
          </svg>
        </div>

        <h2
          id="audio-recovery-title"
          className="font-serif italic text-xl text-[#F7F6F2] mb-2"
        >
          Audio Autoplay Policy
        </h2>

        <p
          id="audio-recovery-desc"
          className="font-sans text-xs text-[#F7F6F2]/70 leading-relaxed mb-6"
        >
          Browser security prevented automatic audio activation. You can retry with unmuted audio or continue seamlessly in muted mode.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            ref={primaryButtonRef}
            type="button"
            onClick={onRetryWithAudio}
            className="rounded-full bg-[#F7F6F2] text-[#111111] px-6 py-2.5 font-sans text-xs uppercase tracking-widest font-semibold transition-all hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F6F2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#181818] cursor-pointer min-h-[44px]"
          >
            Play With Sound
          </button>
          <button
            type="button"
            onClick={onContinueMuted}
            className="rounded-full border border-[#F7F6F2]/30 bg-transparent text-[#F7F6F2] px-6 py-2.5 font-sans text-xs uppercase tracking-widest transition-all hover:border-[#F7F6F2] hover:bg-[#F7F6F2]/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F6F2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#181818] cursor-pointer min-h-[44px]"
          >
            Continue Muted
          </button>
        </div>
      </div>
    </div>
  );
};

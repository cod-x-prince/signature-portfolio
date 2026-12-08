'use client';

import React from 'react';

export interface SkipIntroButtonProps {
  onSkip: () => void;
}

export const SkipIntroButton: React.FC<SkipIntroButtonProps> = ({ onSkip }) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onSkip();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      onSkip();
    }
  };

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 'max(clamp(24px, 4vh, 40px), calc(env(safe-area-inset-bottom, 0px) + 16px))',
        right: 'max(clamp(24px, 4vw, 40px), calc(env(safe-area-inset-right, 0px) + 16px))',
        zIndex: 60,
        mixBlendMode: 'difference',
        pointerEvents: 'auto',
      }}
      className="text-white"
    >
      <button
        type="button"
        id="skip-intro-button"
        data-testid="skip-intro-btn"
        aria-label="Skip introduction and proceed to site"
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className="group relative inline-flex items-center justify-center rounded-full border border-white/40 hover:border-white bg-transparent px-5 py-2.5 font-sans text-xs uppercase tracking-widest text-white transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer min-h-[44px] min-w-[44px]"
        style={{
          backgroundColor: 'transparent',
          color: '#FFFFFF',
          mixBlendMode: 'difference',
        }}
      >
        <span className="relative flex items-center gap-1.5 font-medium pointer-events-none text-white">
          SKIP INTRO
          <span
            aria-hidden="true"
            className="text-[10px] text-white opacity-80 transition-transform duration-150 group-hover:translate-x-0.5"
          >
            ↵
          </span>
        </span>
      </button>
    </div>
  );
};

export default SkipIntroButton;
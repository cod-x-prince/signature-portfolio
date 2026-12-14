'use client';

import React, { useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { LiquidGlassNotch } from '@/components/hello/LiquidGlassNotch';

export interface SkipIntroButtonProps {
  onSkip: () => void;
}

export const SkipIntroButton: React.FC<SkipIntroButtonProps> = ({ onSkip }) => {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [pointerRatio, setPointerRatio] = useState({ x: 0.5, y: 0.2 });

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
        left: 0,
        right: 0,
        marginInline: 'auto',
        bottom: 'max(clamp(24px, 4vh, 40px), calc(env(safe-area-inset-bottom, 0px) + 16px))',
        width: 'clamp(198px, 18vw, 224px)',
        height: '44px',
        zIndex: 20,
        pointerEvents: 'auto',
      }}
    >
      <button
        type="button"
        id="skip-intro-button"
        data-testid="skip-intro-btn"
        aria-label="Skip showreel and proceed to site"
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onMouseMove={(e) => {
          if (shouldReduceMotion) return;
          const rect = e.currentTarget.getBoundingClientRect();
          setPointerRatio({
            x: Math.max(0, Math.min(1, (e.clientX - rect.left) / (rect.width || 1))),
            y: Math.max(0, Math.min(1, (e.clientY - rect.top) / (rect.height || 1))),
          });
        }}
        onMouseLeave={() => setPointerRatio({ x: 0.5, y: 0.2 })}
        className="group relative block w-full h-full rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F6F2]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black cursor-pointer"
      >
        <LiquidGlassNotch
          label="SKIP SHOWREEL"
          isOpen={false}
          shouldReduceMotion={shouldReduceMotion}
          pointerRatio={pointerRatio}
          width={216}
          height={44}
          radius={22}
          bevelWidth={17}
          refractionScale={38}
          chromaticSpread={10}
          srOnlyText=""
          showCenterVignette={false}
          showTextShadow={false}
          labelBlendMode="difference"
        />
      </button>
    </div>
  );
};

export default SkipIntroButton;

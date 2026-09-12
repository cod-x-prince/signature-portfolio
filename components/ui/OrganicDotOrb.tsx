"use client";

import React, { useEffect, useRef } from 'react';

export type DotOrbVariant = 'hero' | 'accent' | 'quiet' | 'micro' | 'custom';

export interface OrganicDotOrbProps {
  variant?: DotOrbVariant;
  radius?: number;
  spacing?: number;
  color?: string;
  baseOpacity?: number;
  breathIntensity?: number;
  interactive?: boolean;
  interactionRadius?: number;
  className?: string;
  style?: React.CSSProperties;
}

const PRESETS: Record<Exclude<DotOrbVariant, 'custom'>, {
  radius: number;
  spacing: number;
  baseOpacity: number;
  breathIntensity: number;
  interactive: boolean;
  interactionRadius: number;
}> = {
  hero: {
    radius: 75,
    spacing: 18,
    baseOpacity: 0.92,
    breathIntensity: 1.0,
    interactive: true,
    interactionRadius: 100,
  },
  accent: {
    radius: 28,
    spacing: 14,
    baseOpacity: 0.82,
    breathIntensity: 0.85,
    interactive: true,
    interactionRadius: 55,
  },
  quiet: {
    radius: 20,
    spacing: 12,
    baseOpacity: 0.70,
    breathIntensity: 0.70,
    interactive: false,
    interactionRadius: 40,
  },
  micro: {
    radius: 12,
    spacing: 10,
    baseOpacity: 0.55,
    breathIntensity: 0.50,
    interactive: false,
    interactionRadius: 30,
  },
};

export const OrganicDotOrb: React.FC<OrganicDotOrbProps> = ({
  variant = 'accent',
  radius: customRadius,
  spacing: customSpacing,
  color = '#FF0003',
  baseOpacity: customOpacity,
  breathIntensity: customBreathIntensity,
  interactive: customInteractive,
  interactionRadius: customInteractionRadius,
  className = '',
  style = {},
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const preset = variant !== 'custom' ? PRESETS[variant] : PRESETS.accent;

  const targetRadius = customRadius ?? preset.radius;
  const targetSpacing = customSpacing ?? preset.spacing;
  const targetBaseOpacity = customOpacity ?? preset.baseOpacity;
  const targetBreathIntensity = customBreathIntensity ?? preset.breathIntensity;
  const targetInteractive = customInteractive ?? preset.interactive;
  const targetInteractionRadius = customInteractionRadius ?? preset.interactionRadius;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;

    let animationFrameId: number | null = null;
    let isVisible = true;

    // Buffer padding around the field
    const padding = Math.max(16, targetRadius * 0.4);
    const canvasLogicalSize = Math.ceil((targetRadius + padding) * 2);
    const centerX = canvasLogicalSize / 2;
    const centerY = canvasLogicalSize / 2;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.floor(canvasLogicalSize * dpr);
    canvas.height = Math.floor(canvasLogicalSize * dpr);
    canvas.style.width = `${canvasLogicalSize}px`;
    canvas.style.height = `${canvasLogicalSize}px`;

    const cols = Math.ceil(canvasLogicalSize / targetSpacing) + 1;
    const rows = Math.ceil(canvasLogicalSize / targetSpacing) + 1;
    const offsetX = (canvasLogicalSize - (cols - 1) * targetSpacing) / 2;
    const offsetY = (canvasLogicalSize - (rows - 1) * targetSpacing) / 2;

    // Pointer state
    let targetPointerX = -9999;
    let targetPointerY = -9999;
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;

    // Breathing Frequencies
    const F_BREATH_1 = (2 * Math.PI) / 5400;
    const F_BREATH_2 = (2 * Math.PI) / 8200;
    const F_HARM_1   = (2 * Math.PI) / 6200;

    const renderStatic = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr, dpr);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * targetSpacing;
          const y = offsetY + r * targetSpacing;

          const dx = x - centerX;
          const dy = y - centerY;
          const dist = Math.hypot(dx, dy);

          if (dist < targetRadius) {
            const u = dist / targetRadius;
            const falloff = 0.5 * (1 + Math.cos(Math.PI * u));
            const influence = falloff;

            if (influence > 0.05) {
              const maxDotR = Math.max(1.8, targetSpacing * 0.16);
              const dotRadius = 0.70 + influence * (maxDotR - 0.70);
              const dotAlpha = Math.min(targetBaseOpacity, influence * targetBaseOpacity);

              ctx.beginPath();
              ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
              ctx.fillStyle = color;
              ctx.globalAlpha = dotAlpha;
              ctx.fill();
            }
          }
        }
      }

      ctx.restore();
    };

    if (prefersReducedMotion) {
      renderStatic();
      return;
    }

    const renderLoop = (time: number) => {
      if (!isVisible) {
        animationFrameId = null;
        return;
      }

      if (pointerActive && !isCoarse && targetInteractive) {
        if (pointerX === -9999) {
          pointerX = targetPointerX;
          pointerY = targetPointerY;
        } else {
          pointerX += (targetPointerX - pointerX) * 0.12;
          pointerY += (targetPointerY - pointerY) * 0.12;
        }
      } else {
        pointerX += (-9999 - pointerX) * 0.08;
        pointerY += (-9999 - pointerY) * 0.08;
      }

      const t = time;
      const bInt = targetBreathIntensity;

      const breathA = Math.sin(t * F_BREATH_1);
      const breathB = Math.sin(t * F_BREATH_2);
      const combinedBreath = bInt * (0.055 * breathA + 0.030 * breathB);

      const dynamicRadius = targetRadius * (1 + combinedBreath);
      const harmWave = t * F_HARM_1;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr, dpr);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * targetSpacing;
          const y = offsetY + r * targetSpacing;

          const dx = x - centerX;
          const dy = y - centerY;
          const theta = Math.atan2(dy, dx);
          const rawDist = Math.hypot(dx, dy);

          const boundaryHarmonic = 1.0 + bInt * 0.035 * Math.sin(2 * theta + harmWave);
          const deformedDist = rawDist / boundaryHarmonic;

          if (deformedDist < dynamicRadius) {
            const u = deformedDist / dynamicRadius;
            const falloff = 0.5 * (1 + Math.cos(Math.PI * u));
            let influence = falloff;

            if (pointerActive && !isCoarse && targetInteractive && pointerX > -5000) {
              const pDist = Math.hypot(x - pointerX, y - pointerY);
              if (pDist < targetInteractionRadius) {
                const pNorm = 1 - pDist / targetInteractionRadius;
                influence = Math.min(1.0, influence + pNorm * pNorm * 0.18);
              }
            }

            if (influence > 0.04) {
              const maxDotR = Math.max(1.8, targetSpacing * 0.16);
              const dotRadius = 0.70 + influence * (maxDotR - 0.70);
              const dotAlpha = Math.min(1.0, influence * targetBaseOpacity);

              ctx.beginPath();
              ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
              ctx.fillStyle = color;
              ctx.globalAlpha = Math.max(0.04, dotAlpha);
              ctx.fill();
            }
          }
        }
      }

      ctx.restore();

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (isCoarse || !targetInteractive || !canvas) return;
      const rect = canvas.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;

      if (
        relX >= -targetInteractionRadius &&
        relX <= canvasLogicalSize + targetInteractionRadius &&
        relY >= -targetInteractionRadius &&
        relY <= canvasLogicalSize + targetInteractionRadius
      ) {
        pointerActive = true;
        targetPointerX = relX;
        targetPointerY = relY;
      } else {
        pointerActive = false;
      }
    };

    const handlePointerLeave = () => {
      pointerActive = false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
          if (isVisible && !prefersReducedMotion) {
            if (animationFrameId === null) {
              animationFrameId = requestAnimationFrame(renderLoop);
            }
          }
        });
      },
      { threshold: [0, 0.05] }
    );

    observer.observe(canvas);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    animationFrameId = requestAnimationFrame(renderLoop);

    return () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
      observer.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [
    targetRadius,
    targetSpacing,
    color,
    targetBaseOpacity,
    targetBreathIntensity,
    targetInteractive,
    targetInteractionRadius,
  ]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`inline-block pointer-events-none select-none ${className}`}
      style={{
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        className="block"
      />
    </div>
  );
};

export default OrganicDotOrb;

"use client";

import React, { useEffect, useRef } from 'react';

interface ThinkingDotsProps {
  className?: string;
}

export const ThinkingDots: React.FC<ThinkingDotsProps> = ({ className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationFrameId: number | null = null;
    let isSectionVisible = true;
    let width = 0;
    let height = 0;
    let dpr = 1;

    // Grid Dimensions & Metrics (Microscopic Cartesian Registration Matrix)
    const SPACING = 18;
    const BASE_RADIUS = 0.75;
    const BASE_ALPHA = 0.065;
    const SPOTLIGHT_RADIUS = 140;
    const MAX_DISPLACEMENT = 2.4; // 2.4px subtle spring displacement

    let cols = 0;
    let rows = 0;
    let offsetX = 0;
    let offsetY = 0;

    // Pointer Tracking & Physical Smoothing
    let pointerX = -9999;
    let pointerY = -9999;
    let targetPointerX = -9999;
    let targetPointerY = -9999;
    let prevTargetX = -9999;
    let prevTargetY = -9999;
    let velocityX = 0;
    let velocityY = 0;
    let pointerSpeed = 0;

    // Short-lived physical wake (250–350ms memory)
    let wakeX = -9999;
    let wakeY = -9999;

    let isPointerActive = false;
    let pointerInfluence = 0;

    const handleResize = () => {
      if (!container || !canvas) return;
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      cols = Math.ceil(width / SPACING) + 1;
      rows = Math.ceil(height / SPACING) + 1;
      offsetX = (width - (cols - 1) * SPACING) / 2;
      offsetY = (height - (rows - 1) * SPACING) / 2;

      if (prefersReducedMotion || isCoarse) {
        renderStatic();
      }
    };

    // Static Render for prefers-reduced-motion or coarse touch devices
    const renderStatic = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr, dpr);

      ctx.fillStyle = `rgba(26, 26, 26, ${BASE_ALPHA.toFixed(3)})`;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * SPACING;
          const y = offsetY + r * SPACING;

          ctx.beginPath();
          ctx.arc(x, y, BASE_RADIUS, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    };

    // ── 60FPS Elastic Physical Dot Grid Loop ─────────────────────────────────────
    const renderLoop = () => {
      if (!isSectionVisible) {
        animationFrameId = null;
        return;
      }

      if (!ctx || !canvas) return;

      // Pointer smoothing & velocity calculations
      if (isPointerActive && !isCoarse) {
        if (pointerX === -9999) {
          pointerX = targetPointerX;
          pointerY = targetPointerY;
          wakeX = targetPointerX;
          wakeY = targetPointerY;
        } else {
          // 12% exponential pointer smoothing
          pointerX += (targetPointerX - pointerX) * 0.12;
          pointerY += (targetPointerY - pointerY) * 0.12;

          // Trailing wake smoothing (~300ms return)
          wakeX += (pointerX - wakeX) * 0.07;
          wakeY += (pointerY - wakeY) * 0.07;

          // Velocity scaling
          if (prevTargetX !== -9999) {
            const vx = targetPointerX - prevTargetX;
            const vy = targetPointerY - prevTargetY;
            velocityX += (vx - velocityX) * 0.2;
            velocityY += (vy - velocityY) * 0.2;
            const rawSpeed = Math.hypot(velocityX, velocityY);
            pointerSpeed = Math.min(1, rawSpeed / 35);
          }
          prevTargetX = targetPointerX;
          prevTargetY = targetPointerY;
        }
        pointerInfluence += (1 - pointerInfluence) * 0.10;
      } else {
        pointerInfluence += (0 - pointerInfluence) * 0.08;
        pointerSpeed += (0 - pointerSpeed) * 0.08;
        prevTargetX = -9999;
        prevTargetY = -9999;
      }

      if (!isPointerActive && pointerInfluence < 0.002) {
        renderStatic();
        animationFrameId = null;
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr, dpr);

      // Effective interaction radius expands slightly with velocity
      const effectiveRadius = SPOTLIGHT_RADIUS * (1 + 0.15 * pointerSpeed);
      const radiusSq = effectiveRadius * effectiveRadius;
      const wakeRadiusSq = (SPOTLIGHT_RADIUS * 0.85) * (SPOTLIGHT_RADIUS * 0.85);

      const hasActiveInfluence = pointerInfluence > 0.005 && !isCoarse;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x0 = offsetX + c * SPACING;
          const y0 = offsetY + r * SPACING;

          let renderX = x0;
          let renderY = y0;
          let dotAlpha = BASE_ALPHA;
          let dotRadius = BASE_RADIUS;

          if (hasActiveInfluence) {
            // 1. Primary Pointer Influence (Repulsion + Reveal)
            const dx = x0 - pointerX;
            const dy = y0 - pointerY;
            const distSq = dx * dx + dy * dy;

            if (distSq < radiusSq) {
              const dist = Math.sqrt(distSq);
              const normDist = 1 - dist / effectiveRadius;
              // Smooth Hermite polynomial (3x^2 - 2x^3)
              const smoothFalloff = normDist * normDist * (3 - 2 * normDist);

              // Directional unit vector away from pointer (gentle repulsion)
              const nx = dist > 0.001 ? dx / dist : 0;
              const ny = dist > 0.001 ? dy / dist : 0;

              // Elastic displacement (1.5px - 3.0px)
              const dispAmount = MAX_DISPLACEMENT * (1 + 0.25 * pointerSpeed) * smoothFalloff * pointerInfluence;
              renderX += nx * dispAmount;
              renderY += ny * dispAmount;

              // Opacity reveal (0.065 -> up to 0.28)
              const revealBoost = smoothFalloff * 0.22 * pointerInfluence;
              dotAlpha = Math.min(0.32, dotAlpha + revealBoost);

              // Radius growth (+22% at center)
              dotRadius = BASE_RADIUS * (1 + 0.22 * smoothFalloff * pointerInfluence);
            }

            // 2. Trailing Wake Influence (Secondary Soft Ripple)
            const wakeDx = x0 - wakeX;
            const wakeDy = y0 - wakeY;
            const wakeDistSq = wakeDx * wakeDx + wakeDy * wakeDy;

            if (wakeDistSq < wakeRadiusSq && distSq >= radiusSq * 0.35) {
              const wakeDist = Math.sqrt(wakeDistSq);
              const wakeNorm = 1 - wakeDist / (SPOTLIGHT_RADIUS * 0.85);
              const wakeFalloff = wakeNorm * wakeNorm * (3 - 2 * wakeNorm);

              const wakeNx = wakeDist > 0.001 ? wakeDx / wakeDist : 0;
              const wakeNy = wakeDist > 0.001 ? wakeDy / wakeDist : 0;

              const wakeDisp = 0.9 * wakeFalloff * pointerInfluence;
              renderX += wakeNx * wakeDisp;
              renderY += wakeNy * wakeDisp;

              dotAlpha = Math.min(0.32, dotAlpha + wakeFalloff * 0.08 * pointerInfluence);
            }
          }

          ctx.beginPath();
          ctx.arc(renderX, renderY, dotRadius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(26, 26, 26, ${dotAlpha.toFixed(3)})`;
          ctx.fill();
        }
      }

      ctx.restore();

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    // Pointer Event Listeners
    const handlePointerMove = (e: PointerEvent) => {
      if (isCoarse || !container) return;
      const rect = container.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;

      if (relX >= 0 && relX <= rect.width && relY >= 0 && relY <= rect.height) {
        isPointerActive = true;
        targetPointerX = relX;
        targetPointerY = relY;
        if (animationFrameId === null && isSectionVisible && !prefersReducedMotion && !isCoarse) {
          animationFrameId = requestAnimationFrame(renderLoop);
        }
      } else {
        isPointerActive = false;
      }
    };

    const handlePointerLeave = () => {
      isPointerActive = false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isSectionVisible = entry.isIntersecting;
          if (isSectionVisible && !prefersReducedMotion && !isCoarse) {
            if (animationFrameId === null) {
              animationFrameId = requestAnimationFrame(renderLoop);
            }
          } else if (!isSectionVisible) {
            if (animationFrameId !== null) {
              cancelAnimationFrame(animationFrameId);
              animationFrameId = null;
            }
          }
        });
      },
      { threshold: 0, rootMargin: '300px 0px' }
    );

    observer.observe(container);

    handleResize();

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    if (!prefersReducedMotion && !isCoarse) {
      animationFrameId = requestAnimationFrame(renderLoop);
    }

    return () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`absolute inset-0 w-full h-full pointer-events-none select-none z-0 overflow-hidden ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
      />
    </div>
  );
};

export default ThinkingDots;


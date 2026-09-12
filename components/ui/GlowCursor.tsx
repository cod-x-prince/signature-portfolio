"use client";

import React, { useRef, useEffect } from 'react';

export interface GlowCursorProps {
  children?: React.ReactNode;
  className?: string;
  color?: string;
  secondaryColor?: string;
  trailLength?: number;
  trailWidth?: number;
  trailTaper?: number;
  followSpeed?: number;
  glowIntensity?: number;
  glowSpread?: number;
  hotspot?: number;
  brightness?: number;
  opacity?: number;
  pulseSpeed?: number;
  noiseStrength?: number;
  idleFade?: boolean;
  idleTimeout?: number;
  fadeDuration?: number;
  blendMode?: GlobalCompositeOperation;
  enabled?: boolean;
}

interface Point {
  x: number;
  y: number;
  age: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  return [
    parseInt(clean.substring(0, 2), 16),
    parseInt(clean.substring(2, 4), 16),
    parseInt(clean.substring(4, 6), 16),
  ];
}

export const GlowCursor: React.FC<GlowCursorProps> = ({
  children,
  className = '',
  color = '#D8C7AE',
  secondaryColor = '#8F806B',
  trailLength = 32,
  trailWidth = 6,
  trailTaper = 0.88,
  followSpeed = 0.14,
  glowIntensity = 1.3,
  glowSpread = 0.9,
  hotspot = 0.38,
  brightness = 1.05,
  opacity = 0.65,
  pulseSpeed = 0.35,
  noiseStrength = 0.025,
  idleFade = true,
  idleTimeout = 600,
  fadeDuration = 750,
  blendMode = 'screen',
  enabled = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isPointerInsideRef = useRef(false);
  const mousePosRef = useRef({ x: -1000, y: -1000 });
  const headPosRef = useRef({ x: -1000, y: -1000 });
  const pointsRef = useRef<Point[]>([]);
  const lastMoveTimeRef = useRef(0);
  const opacityRef = useRef(0);

  useEffect(() => {
    if (
      !enabled ||
      (typeof window !== 'undefined' &&
        (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window))
    ) {
      return;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number | null = null;
    let width = container.clientWidth || 800;
    let height = container.clientHeight || 600;
    let bounds = container.getBoundingClientRect();
    let boundsDirty = false;
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 2);

    const rgbPrimary = hexToRgb(color);
    const rgbSecondary = hexToRgb(secondaryColor);

    const handleResize = () => {
      if (!container || !canvas) return;
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
      bounds = container.getBoundingClientRect();
      boundsDirty = false;
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    handleResize();

    const getBounds = () => {
      if (boundsDirty) {
        bounds = container.getBoundingClientRect();
        boundsDirty = false;
      }
      return bounds;
    };

    // Scrolling changes viewport-relative coordinates; defer the one layout read
    // until the next pointer event that needs it.
    const markBoundsDirty = () => {
      boundsDirty = true;
    };

    const handlePointerEnter = (e: PointerEvent) => {
      isPointerInsideRef.current = true;
      const rect = getBounds();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      mousePosRef.current = { x, y };
      if (headPosRef.current.x < -500) {
        headPosRef.current = { x, y };
      }
      lastMoveTimeRef.current = performance.now();

      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('section-cursor-override', { detail: { active: true, type: 'glow' } })
        );
      }

      if (animId === null) {
        lastTime = performance.now();
        animId = requestAnimationFrame(render);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      isPointerInsideRef.current = true;
      const rect = getBounds();
      mousePosRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
      lastMoveTimeRef.current = performance.now();

      if (animId === null) {
        lastTime = performance.now();
        animId = requestAnimationFrame(render);
      }
    };

    const handlePointerLeave = () => {
      isPointerInsideRef.current = false;
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('section-cursor-override', { detail: { active: false } })
        );
      }
    };

    container.addEventListener('pointerenter', handlePointerEnter);
    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('scroll', markBoundsDirty, { passive: true, capture: true });

    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Handle idle fade calculations
      const timeSinceMove = now - lastMoveTimeRef.current;
      let targetOpacity = 0;
      if (isPointerInsideRef.current) {
        if (idleFade && timeSinceMove > idleTimeout) {
          const fadeProgress = Math.min(1, (timeSinceMove - idleTimeout) / fadeDuration);
          targetOpacity = (1 - fadeProgress) * opacity;
        } else {
          targetOpacity = opacity;
        }
      }

      opacityRef.current += (targetOpacity - opacityRef.current) * Math.min(1, dt * 8);

      // Idle sleep: if cursor is outside and glow has faded out, clear canvas once and sleep
      if (!isPointerInsideRef.current && opacityRef.current <= 0.005) {
        ctx.clearRect(0, 0, width, height);
        pointsRef.current = [];
        animId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      if (opacityRef.current > 0.005) {
        // Smooth head tracking towards mouse position
        headPosRef.current.x += (mousePosRef.current.x - headPosRef.current.x) * followSpeed;
        headPosRef.current.y += (mousePosRef.current.y - headPosRef.current.y) * followSpeed;

        // Add current head point
        pointsRef.current.unshift({
          x: headPosRef.current.x,
          y: headPosRef.current.y,
          age: 0,
        });

        // Trim trail length
        if (pointsRef.current.length > trailLength) {
          pointsRef.current.length = trailLength;
        }

        const pulse = 1.0 + Math.sin(now * 0.003 * pulseSpeed) * 0.08;
        const currentAlpha = opacityRef.current * brightness;

        ctx.save();
        ctx.globalCompositeOperation = blendMode;

        // 1. Draw outer diffuse glow
        for (let i = pointsRef.current.length - 1; i >= 0; i--) {
          const pt = pointsRef.current[i];
          const progress = 1 - i / pointsRef.current.length;
          const radius = (trailWidth * 4.5 * glowSpread * progress + 2) * pulse;
          const pointAlpha = currentAlpha * 0.22 * glowIntensity * progress;

          if (pointAlpha > 0.001) {
            const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, Math.max(1, radius));
            grad.addColorStop(0, `rgba(${rgbSecondary[0]}, ${rgbSecondary[1]}, ${rgbSecondary[2]}, ${pointAlpha})`);
            grad.addColorStop(1, `rgba(${rgbSecondary[0]}, ${rgbSecondary[1]}, ${rgbSecondary[2]}, 0)`);

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, Math.max(1, radius), 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 2. Draw core luminous trail line
        if (pointsRef.current.length > 1) {
          for (let i = 0; i < pointsRef.current.length - 1; i++) {
            const p1 = pointsRef.current[i];
            const p2 = pointsRef.current[i + 1];
            const progress = 1 - i / pointsRef.current.length;
            const w = Math.max(0.5, trailWidth * Math.pow(progress, trailTaper));
            const segAlpha = currentAlpha * progress;

            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${rgbPrimary[0]}, ${rgbPrimary[1]}, ${rgbPrimary[2]}, ${segAlpha})`;
            ctx.lineWidth = w;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke();
          }
        }

        // 3. Draw head hotspot
        if (pointsRef.current.length > 0 && hotspot > 0) {
          const head = pointsRef.current[0];
          const hotRadius = (trailWidth * 2.5 * hotspot + 2) * pulse;
          const grad = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, Math.max(1, hotRadius));
          grad.addColorStop(0, `rgba(255, 255, 255, ${currentAlpha * 0.9})`);
          grad.addColorStop(0.4, `rgba(${rgbPrimary[0]}, ${rgbPrimary[1]}, ${rgbPrimary[2]}, ${currentAlpha * 0.6})`);
          grad.addColorStop(1, `rgba(${rgbPrimary[0]}, ${rgbPrimary[1]}, ${rgbPrimary[2]}, 0)`);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(head.x, head.y, Math.max(1, hotRadius), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      if (animId !== null) cancelAnimationFrame(animId);
      container.removeEventListener('pointerenter', handlePointerEnter);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('scroll', markBoundsDirty, true);
      resizeObserver.disconnect();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('section-cursor-override', { detail: { active: false } })
        );
      }
    };
  }, [
    enabled,
    color,
    secondaryColor,
    trailLength,
    trailWidth,
    trailTaper,
    followSpeed,
    glowIntensity,
    glowSpread,
    hotspot,
    brightness,
    opacity,
    pulseSpeed,
    noiseStrength,
    idleFade,
    idleTimeout,
    fadeDuration,
    blendMode,
  ]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-[6]"
        aria-hidden="true"
      />
      {children}
    </div>
  );
};

export default GlowCursor;

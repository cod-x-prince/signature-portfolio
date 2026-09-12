"use client";

import React, { useEffect, useRef } from 'react';
import { motion, MotionValue, useTransform, useReducedMotion } from 'framer-motion';

interface PositionEnvironmentProps {
  scrollYProgress: MotionValue<number>;
  containerRef?: React.RefObject<HTMLDivElement | null>;
}

export const PositionEnvironment: React.FC<PositionEnvironmentProps> = ({
  scrollYProgress,
  containerRef,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const lightRef = useRef<HTMLDivElement>(null);
  const secondaryLightRef = useRef<HTMLDivElement>(null);

  // Spatial lifecycle: Quiet, expansive arrival corridor between METHOD workspace and CONTACT world
  // Environment translation: +30px -> 0px -> -25px (slower and more deliberate than METHOD)
  const envY = useTransform(scrollYProgress, [0, 0.5, 1], [30, 0, -25]);
  const envOpacity = useTransform(scrollYProgress, [0, 0.2, 0.5, 0.8, 1], [0, 0.22, 0.32, 0.22, 0]);
  const envScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.99, 1.0, 1.01]);

  // Subtle indirect atmospheric pointer response
  // Sensation: "A quiet room with moving light" — indirect, high-inertia ambient response without a visible cursor
  useEffect(() => {
    if (shouldReduceMotion || typeof window === 'undefined') return;

    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse) return;

    const lightEl = lightRef.current;
    const secondaryLightEl = secondaryLightRef.current;
    if (!lightEl) return;
    const targetElement = containerRef?.current || lightEl.parentElement;
    if (!targetElement) return;

    let rafId: number | null = null;
    let isIntersecting = true;
    let isPointerInside = false;

    // Equilibrium coordinates (% offset from center)
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;
    let currentIntensity = 1.0;
    let targetIntensity = 1.0;

    let lastPointerX = 0;
    let lastPointerY = 0;
    let lastTime = performance.now();
    let idleTimer: NodeJS.Timeout | null = null;
    let bounds = targetElement.getBoundingClientRect();
    let boundsDirty = false;

    const measureBounds = () => {
      bounds = targetElement.getBoundingClientRect();
      boundsDirty = false;
    };

    const getBounds = () => {
      if (boundsDirty) measureBounds();
      return bounds;
    };

    const markBoundsDirty = () => {
      boundsDirty = true;
    };

    const resizeObserver = new ResizeObserver(measureBounds);
    resizeObserver.observe(targetElement);

    const LERP_FACTOR = 0.032; // Low frequency inertia: light floats softly

    const animate = () => {
      if (!isIntersecting) return;

      // Inertial spring-damped interpolation towards target offset
      currentX += (targetX - currentX) * LERP_FACTOR;
      currentY += (targetY - currentY) * LERP_FACTOR;
      currentIntensity += (targetIntensity - currentIntensity) * LERP_FACTOR;

      // Apply subtle spatial shift and luminance directly to DOM elements
      lightEl.style.setProperty('--light-x', `${currentX.toFixed(3)}%`);
      lightEl.style.setProperty('--light-y', `${currentY.toFixed(3)}%`);
      lightEl.style.setProperty('--light-intensity', currentIntensity.toFixed(3));

      if (secondaryLightEl) {
        secondaryLightEl.style.setProperty('--light-x', `${(currentX * 0.75).toFixed(3)}%`);
        secondaryLightEl.style.setProperty('--light-y', `${(currentY * 0.75).toFixed(3)}%`);
        secondaryLightEl.style.setProperty('--light-intensity', currentIntensity.toFixed(3));
      }

      rafId = requestAnimationFrame(animate);
    };

    // Observer to suspend RAF when Section 05 is off-screen
    let observer: IntersectionObserver | null = null;

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isIntersecting = entry.isIntersecting;
          if (isIntersecting) {
            if (!rafId) rafId = requestAnimationFrame(animate);
          } else {
            if (rafId) {
              cancelAnimationFrame(rafId);
              rafId = null;
            }
          }
        });
      },
      { threshold: 0.05 }
    );
    observer.observe(targetElement);

    rafId = requestAnimationFrame(animate);

    // Pointer move handler (indirect atmospheric deflection)
    const handlePointerMove = (e: PointerEvent) => {
      isPointerInside = true;
      const rect = getBounds();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        // Calculate normalized offset relative to section center (-0.5 to +0.5)
        const nx = (e.clientX - (rect.left + rect.width / 2)) / rect.width;
        const ny = (e.clientY - (rect.top + rect.height / 2)) / rect.height;

        // Max spatial influence: subtle ±4.2% horizontal, ±3.2% vertical offset
        targetX = nx * 8.4;
        targetY = ny * 6.4;

        // Measure subtle pointer velocity for momentary luminous breathing
        const now = performance.now();
        const dt = Math.max(16, now - lastTime);
        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        const speed = Math.sqrt(dx * dx + dy * dy) / dt;

        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        lastTime = now;

        // Velocity subtly increases atmospheric luminous depth (+3% to +7% max)
        targetIntensity = Math.min(1.08, 1.0 + speed * 0.04);

        if (idleTimer) clearTimeout(idleTimer);
        idleTimer = setTimeout(() => {
          // When pointer comes to rest, intensity settles calmly
          targetIntensity = 1.0;
        }, 300);
      } else {
        // Outside section bounds: softly return to equilibrium
        targetX = 0;
        targetY = 0;
        targetIntensity = 1.0;
      }
    };

    const handlePointerLeave = () => {
      isPointerInside = false;
      targetX = 0;
      targetY = 0;
      targetIntensity = 1.0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', markBoundsDirty, { passive: true, capture: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (idleTimer) clearTimeout(idleTimer);
      observer?.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', markBoundsDirty, true);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [containerRef, shouldReduceMotion]);

  return (
    <motion.div
      aria-hidden="true"
      style={
        shouldReduceMotion
          ? { opacity: 0.22 }
          : {
              y: envY,
              opacity: envOpacity,
              scale: envScale,
            }
      }
      className="absolute inset-x-0 -top-36 -bottom-36 pointer-events-none select-none z-0 overflow-visible flex items-center justify-center"
    >
      {/* Primary Atmospheric Soft Volume:
          An expansive, serene warm ivory arrival room with inertial ambient deflection.
          Radial volume in #EAE6DE and #F3F1EB subtly shifting with ambient pointer inertia. */}
      <div
        ref={lightRef}
        className="w-full max-w-7xl h-[95%] rounded-[4.5rem] relative"
        style={{
          background:
            'radial-gradient(ellipse 88% 72% at calc(50% + var(--light-x, 0%)) calc(50% + var(--light-y, 0%)), rgba(234, 230, 222, calc(0.52 * var(--light-intensity, 1))) 0%, rgba(243, 241, 235, calc(0.26 * var(--light-intensity, 1))) 55%, rgba(243, 241, 235, 0) 100%)',
          maskImage:
            'radial-gradient(ellipse 92% 82% at 50% 50%, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 82%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 92% 82% at 50% 50%, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 82%)',
        }}
      >
        {/* Secondary Soft Aperture Bloom Layer for Subtle Dimensional Depth */}
        <div
          ref={secondaryLightRef}
          className="absolute inset-0 rounded-[4.5rem] opacity-60"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at calc(48% + var(--light-x, 0%)) calc(52% + var(--light-y, 0%)), rgba(246, 243, 237, calc(0.38 * var(--light-intensity, 1))) 0%, rgba(243, 241, 235, 0) 70%)',
          }}
        />
      </div>
    </motion.div>
  );
};

export default PositionEnvironment;

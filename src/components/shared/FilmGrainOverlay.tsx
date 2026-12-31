'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface FilmGrainOverlayProps {
  /** Surface polarity so grain contrast & ambient glow stay balanced on Royal Black vs Royal White. */
  surface: 'dark' | 'light';
  /** Optional extra Tailwind classes (e.g., border-radius matching parent). */
  className?: string;
}

const TILE_SIZE = 160;
const TICK_MS = 100;

/**
 * Generates an organic monochrome 35mm grain tile data URL on a small offscreen canvas.
 * Using a CSS-tiled canvas data URL satisfies strict CSP (`img-src 'self' blob: data:`)
 * while avoiding per-frame 2D canvas redraws.
 */
function buildGrainTile(surface: 'dark' | 'light'): string {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = TILE_SIZE;
  canvas.height = TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(TILE_SIZE, TILE_SIZE);
  const data = img.data;
  const isDark = surface === 'dark';

  for (let i = 0; i < data.length; i += 4) {
    // Biased gaussian-like distribution by averaging two uniform draws
    const r = (Math.random() + Math.random()) * 0.5;
    if (isDark) {
      // Soft silver-halide specks on Royal Black (#09090C)
      const lum = Math.round(165 + r * 90);
      const alpha = r > 0.48 ? Math.round((r - 0.48) * 2 * 255) : 0;
      data[i] = lum;
      data[i + 1] = lum;
      data[i + 2] = Math.min(255, lum + 8);
      data[i + 3] = alpha;
    } else {
      // Delicate graphite/mineral tooth specks on Royal White (#FAF9F6)
      const shade = Math.round(14 + (1 - r) * 38);
      const alpha = r > 0.5 ? Math.round((r - 0.5) * 2 * 235) : 0;
      data[i] = shade;
      data[i + 1] = shade;
      data[i + 2] = shade + 6;
      data[i + 3] = alpha;
    }
  }

  ctx.putImageData(img, 0, 0);
  try {
    return canvas.toDataURL('image/png');
  } catch {
    return '';
  }
}

const tileCache: Partial<Record<'dark' | 'light', string>> = {};

function getCachedGrainTile(surface: 'dark' | 'light'): string {
  const existing = tileCache[surface];
  if (existing) return existing;
  const created = buildGrainTile(surface);
  if (created) tileCache[surface] = created;
  return created;
}

/**
 * Dynamic, non-static film grain and subtle ambient glow overlay.
 * Shifts tile phase at ~10fps only while visible in the viewport and respects reduced motion.
 */
export function FilmGrainOverlay({ surface, className = '' }: FilmGrainOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const grainRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const grainEl = grainRef.current;
    if (!grainEl) return;
    const tile = getCachedGrainTile(surface);
    grainEl.style.backgroundImage = tile ? `url("${tile}")` : '';
  }, [surface]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      const rafId = window.requestAnimationFrame(() => setIsVisible(true));
      return () => window.cancelAnimationFrame(rafId);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.01 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !isVisible) return;

    let step = 0;
    const tick = () => {
      if (document.hidden) return;
      step = (step + 1) % 64;
      const grainEl = grainRef.current;
      if (grainEl) {
        const x = Math.floor(Math.random() * TILE_SIZE);
        const y = Math.floor(Math.random() * TILE_SIZE);
        grainEl.style.backgroundPosition = `${x}px ${y}px`;
      }
      const glowEl = glowRef.current;
      if (glowEl) {
        // Gentle non-static organic breath layered over CSS ambient drift
        const pulse = Math.sin((step / 64) * Math.PI * 2) * 0.14;
        glowEl.style.opacity = String((surface === 'dark' ? 0.92 : 0.9) + pulse * 0.5);
      }
    };

    const id = window.setInterval(tick, TICK_MS);
    return () => window.clearInterval(id);
  }, [isVisible, prefersReducedMotion, surface]);

  const isDark = surface === 'dark';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden select-none ${className}`}
    >
      {/* Subtle non-static ambient grainy glow */}
      <div
        ref={glowRef}
        className={`absolute -inset-[12%] transition-opacity duration-500 ${
          prefersReducedMotion ? '' : 'animate-[pulse_9s_ease-in-out_infinite]'
        }`}
        style={{
          backgroundImage: isDark
            ? 'radial-gradient(ellipse 64% 52% at 50% 34%, rgba(218, 224, 245, 0.065) 0%, rgba(168, 178, 212, 0.025) 45%, transparent 76%), radial-gradient(ellipse 48% 42% at 80% 78%, rgba(250, 249, 246, 0.032) 0%, transparent 72%)'
            : 'radial-gradient(ellipse 68% 56% at 50% 34%, rgba(255, 255, 255, 0.72) 0%, rgba(244, 241, 234, 0.28) 48%, transparent 78%), radial-gradient(ellipse 52% 44% at 18% 82%, rgba(20, 20, 28, 0.026) 0%, transparent 74%)',
          willChange: prefersReducedMotion ? 'auto' : 'opacity',
        }}
      />

      {/* Fine dynamic 35mm film grain layer */}
      <div
        ref={grainRef}
        className="absolute inset-0"
        style={{
          backgroundRepeat: 'repeat',
          backgroundSize: `${TILE_SIZE}px ${TILE_SIZE}px`,
          opacity: isDark ? 0.055 : 0.042,
          mixBlendMode: isDark ? 'screen' : 'multiply',
        }}
      />
    </div>
  );
}

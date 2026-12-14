"use client";

import React, { useId, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useIsClient } from '@/hooks/useIsClient';
import { EASE_SHUTTER } from '@/lib/intro-state';

interface LiquidGlassNotchProps {
  label?: string;
  isOpen: boolean;
  shouldReduceMotion?: boolean;
  pointerRatio?: { x: number; y: number };
  width?: number;
  height?: number;
  radius?: number;
  bevelWidth?: number;
  refractionScale?: number;
  chromaticSpread?: number;
  srOnlyText?: string;
  showCenterVignette?: boolean;
  showTextShadow?: boolean;
  labelBlendMode?: 'normal' | 'difference';
}

/**
 * Generates an exact 2D Signed Distance Field (SDF) bevel normal map
 * for a full-pill curved capsule on an offscreen canvas.
 *
 * - Flat optical core (d >= bevelWidth): neutral (128, 128) -> zero distortion, 0 blur.
 * - Curved meniscus rim & semicircular ends (0 <= d < bevelWidth): steep convex
 *   Snell's-Law inward normals so light bends cleanly around the glass perimeter.
 */
function buildCapsuleNormalMap(
  width: number,
  height: number,
  radius: number,
  bevelWidth: number
): string {
  if (typeof document === 'undefined') return '';

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  const halfW = width / 2;
  const halfH = height / 2;
  const r = Math.min(radius, halfW, halfH);
  const bx = halfW - r;
  const by = halfH - r;

  for (let y = 0; y < height; y++) {
    const py = y + 0.5 - halfH;
    const ay = Math.abs(py);
    const qy = ay - by;

    for (let x = 0; x < width; x++) {
      const px = x + 0.5 - halfW;
      const ax = Math.abs(px);
      const qx = ax - bx;

      const outX = Math.max(qx, 0);
      const outY = Math.max(qy, 0);
      const outDist = Math.hypot(outX, outY);
      const inDist = Math.min(Math.max(qx, qy), 0);
      const sdf = outDist + inDist - r; // <= 0 inside capsule

      let ux = 0;
      let uy = 0;
      if (qx > 0 && qy > 0) {
        const len = Math.hypot(qx, qy) || 1;
        ux = (Math.sign(px) * qx) / len;
        uy = (Math.sign(py) * qy) / len;
      } else if (qy > qx) {
        uy = Math.sign(py);
      } else {
        ux = Math.sign(px);
      }

      let dx = 0;
      let dy = 0;

      if (sdf <= 0) {
        const d = -sdf;
        if (d < bevelWidth) {
          // Continuous optical meniscus profile: C1 smooth at flat core, steep at rim
          const t = 1 - d / bevelWidth;
          const slope = Math.sin((t * Math.PI) / 2) * (0.45 + 0.55 * t);
          dx = -ux * slope;
          dy = -uy * slope;
        }
      } else {
        dx = -ux;
        dy = -uy;
      }

      const idx = (y * width + x) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(128 + dx * 127)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(128 + dy * 127)));
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL('image/png');
}

export const LiquidGlassNotch: React.FC<LiquidGlassNotchProps> = ({
  label = 'HELLO',
  isOpen,
  shouldReduceMotion = false,
  pointerRatio = { x: 0.5, y: 0.2 },
  width = 144,
  height = 44,
  radius = 22,
  bevelWidth = 17,
  refractionScale = 38,
  chromaticSpread = 10,
  srOnlyText,
  showCenterVignette = true,
  showTextShadow = true,
  labelBlendMode = 'normal',
}) => {
  const rawId = useId();
  const filterId = `liquid-glass-refraction-${rawId.replace(/[^a-zA-Z0-9-_]/g, '')}`;
  const isClient = useIsClient();

  const normalMapUrl = useMemo(
    () => (isClient ? buildCapsuleNormalMap(width, height, radius, bevelWidth) : ''),
    [isClient, width, height, radius, bevelWidth]
  );

  // Fresnel grazing-light angle tracks pointer position cleanly without diffused glow
  const specularAngle = useMemo(() => {
    if (shouldReduceMotion) return 135;
    const dx = pointerRatio.x - 0.5;
    const dy = pointerRatio.y - 0.5;
    return Math.round((Math.atan2(dy, dx) * 180) / Math.PI + 90);
  }, [pointerRatio.x, pointerRatio.y, shouldReduceMotion]);

  return (
    <div className="relative w-full h-full overflow-hidden rounded-full">
      {/* Inline SVG Snell's-Law Optical Refraction + Cauchy RGB Chromatic Aberration Filter */}
      {normalMapUrl && (
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          className="absolute pointer-events-none overflow-hidden"
        >
          <defs>
            <filter
              id={filterId}
              x="0%"
              y="0%"
              width="100%"
              height="100%"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={normalMapUrl}
                x="0"
                y="0"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                result="normalMap"
              />

              {/* Red, Green, Blue wavelengths refract at distinct angles at curved glass rim */}
              <feDisplacementMap
                in="SourceGraphic"
                in2="normalMap"
                scale={Math.max(0, refractionScale - chromaticSpread)}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispR"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="normalMap"
                scale={refractionScale}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispG"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="normalMap"
                scale={refractionScale + chromaticSpread}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispB"
              />

              <feColorMatrix
                in="dispR"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="chanR"
              />
              <feColorMatrix
                in="dispG"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="chanG"
              />
              <feColorMatrix
                in="dispB"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="chanB"
              />

              <feBlend in="chanR" in2="chanG" mode="screen" result="chanRG" />
              <feBlend in="chanRG" in2="chanB" mode="screen" result="refracted" />
            </filter>
          </defs>
        </svg>
      )}

      {/* Layer 1: Crystal-clear optical glass body (zero blur, high transmission) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none rounded-full"
        style={{
          backgroundColor: 'rgba(12, 12, 14, 0.14)',
          backdropFilter: normalMapUrl
            ? `url(#${filterId}) saturate(1.28) contrast(1.08) brightness(1.06)`
            : 'saturate(1.28) contrast(1.08) brightness(1.06)',
        }}
      />

      {/* Layer 2: Inner Total Internal Reflection (TIR) meniscus ring + crisp chamfer edge */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none rounded-full"
        style={{
          boxShadow:
            'inset 0 0 0 1.5px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.48), inset 0 -1px 0 rgba(190, 232, 255, 0.24)',
        }}
      />

      {/* Layer 3: Subtle optical contrast vignette strictly behind centered label */}
      {showCenterVignette && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none rounded-full"
          style={{
            background:
              'radial-gradient(ellipse 64% 58% at 50% 50%, rgba(10, 10, 12, 0.42) 0%, rgba(10, 10, 12, 0) 100%)',
          }}
        />
      )}

      {/* Layer 4: Outer 1px Fresnel specular rim with subtle prismatic grazing dispersion */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none rounded-full transition-opacity duration-300 group-hover:opacity-100 opacity-90"
        style={{
          padding: '1px',
          background: `linear-gradient(${specularAngle}deg, rgba(255, 255, 255, 0.90) 0%, rgba(165, 232, 255, 0.48) 18%, rgba(255, 255, 255, 0.14) 44%, rgba(255, 200, 175, 0.36) 72%, rgba(255, 255, 255, 0.68) 100%)`,
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          maskComposite: 'exclude',
        }}
      />

      {/* Layer 5: Interactive HELLO ↔ CLOSE label */}
      <div
        className={`relative ${labelBlendMode === 'difference' ? '' : 'z-10 '}flex w-full h-full items-center justify-center overflow-hidden`}
        style={labelBlendMode === 'difference' ? { mixBlendMode: 'difference' } : undefined}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={label}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: shouldReduceMotion ? 0.08 : 0.18, ease: EASE_SHUTTER }}
            className="font-sans text-[11px] sm:text-[11.5px] font-semibold tracking-[0.24em] uppercase text-[#F7F6F2] transition-[letter-spacing] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:tracking-[0.28em]"
            style={
              showTextShadow
                ? { textShadow: '0 1px 2px rgba(0, 0, 0, 0.55)' }
                : undefined
            }
          >
            {label}
          </motion.span>
        </AnimatePresence>
        <span className="sr-only">
          {srOnlyText !== undefined
            ? srOnlyText
            : isOpen
            ? ' (Close Identity Shutter)'
            : ' (Open Identity Shutter)'}
        </span>
      </div>
    </div>
  );
};

export default LiquidGlassNotch;

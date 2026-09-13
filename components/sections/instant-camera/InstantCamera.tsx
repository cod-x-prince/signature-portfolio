"use client";

/**
 * InstantCamera.tsx — Sandwich Compositing Architecture
 *
 * Visual stack (back → front), all sharing ONE coordinate parent (.cameraStage):
 *
 *   z:  2-3   Ground & contact shadows
 *   z:  5     .cameraBack     — full camera PNG (behind photos)
 *   z: 15     .cameraPrintLayer → .photoWrapper pool (all active photos)
 *   z: 25     .cameraFront    — same camera PNG + SVG mask with slot hole
 *   z: 35     .shutterButtonHotspot
 *
 * The slot hole in .cameraFront uses an SVG <mask> (CameraSlotMask) that makes the
 * front camera image transparent over the exact black print slot (Y 79–83%, X 19.5–80.5%).
 *
 * Pixel-calibrated from polaroid-camera.png (1024 × 682):
 *   Slot top:    y = 79.0%
 *   Slot bottom: y = 83.0%
 *   Slot left:   x = 19.5%
 *   Slot right:  x = 80.5%
 *   Slot center: x = 50.0%, y = 80.5%
 *
 * Photo origin: anchored at top: 80.5% (slot center Y) inside .slotFeedContainer.
 * Photo travel:
 *   HIDDEN      → y = -100% (fully occluded by cameraFront above slot)
 *   PRINTING    → y = +18%  (emerged through slot, fully visible)
 *   DEVELOPING  → y = +18%  (resting, fully visible below slot)
 *   FALLING     → y = +180% (floating down, fading out)
 */

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ZigZagMask } from './ZigZagMask';
import { CameraSlotMask } from './CameraSlotMask';
import { CameraInteractionCue } from './CameraInteractionCue';
import { PORTRAIT_LIST } from '@/content/portraitData';
import styles from './InstantCamera.module.css';

export interface InstantCameraItem {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  genre?: string;
}

export interface InstantCameraProps {
  items?: InstantCameraItem[];
  autoPrint?: boolean;
  debug?: boolean;
  className?: string;
}

type PhotoLifecycleState = 'HIDDEN' | 'PRINTING' | 'DEVELOPING' | 'FALLING';

interface PoolSlot {
  slotId: number;
  keyId: number;
  state: PhotoLifecycleState;
  zIndex: number;
  item: InstantCameraItem;
}

const SPAWN_INTERVAL_MS   = 8800;
const PRINT_DURATION_MS   = 6800;
const DEVELOP_DURATION_MS = 3500;
const FALL_DURATION_MS    = 5000;

// SVG mask & clipPath ID references — must match CameraSlotMask and ZigZagMask
const SLOT_MASK_ID   = 'camera-slot-mask';
const SLOT_CLIP_ID   = 'camera-slot-clip';
const ZIGZAG_MASK_ID = 'instant-photo-zigzag-mask';

export const InstantCamera: React.FC<InstantCameraProps> = ({
  items,
  autoPrint = true,
  debug = false,
  className = '',
}) => {
  const activeItems = useMemo<InstantCameraItem[]>(() => {
    if (items && items.length > 0) return items;
    return PORTRAIT_LIST.map((url, i) => ({
      id: `portrait-${i + 1}`,
      title: 'PARMBEER SINGH',
      subtitle: `PORTRAIT ${String(i + 1).padStart(2, '0')}`,
      imageUrl: url,
    }));
  }, [items]);

  const defaultItem = activeItems[0];

  const [pool, setPool] = useState<PoolSlot[]>([
    { slotId: 0, keyId: 0, state: 'HIDDEN', zIndex: 14, item: defaultItem },
    { slotId: 1, keyId: 1, state: 'HIDDEN', zIndex: 14, item: defaultItem },
    { slotId: 2, keyId: 2, state: 'HIDDEN', zIndex: 14, item: defaultItem },
  ]);

  const [printCount, setPrintCount] = useState(0);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isShutterDepressed, setIsShutterDepressed] = useState(false);
  const [isDebugActive, setIsDebugActive] = useState(debug);
  const [isCueHidden, setIsCueHidden] = useState(false);
  const [isCameraHovered, setIsCameraHovered] = useState(false);

  const nextSlotRef          = useRef(0);
  const nextItemRef          = useRef(0);
  const nextKeyRef           = useRef(3);
  const rootRef              = useRef<HTMLDivElement>(null);
  const isVisibleRef         = useRef(true);
  const timersRef            = useRef<ReturnType<typeof setTimeout>[]>([]);
  const cueRestoreTimerRef   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefersReducedMotion = useReducedMotion();

  // Cleanup all pending animation timers on unmount
  useEffect(() => {
    return () => {
      if (cueRestoreTimerRef.current) clearTimeout(cueRestoreTimerRef.current);
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current = [];
    };
  }, []);

  // 'D' toggles debug overlay (development/testing only)
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'd' || e.key === 'D') setIsDebugActive(p => !p);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Pause when scrolled off-screen
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([entry]) => {
      isVisibleRef.current = entry.isIntersecting;
    }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // ─── Print core engine ──────────────────────────────────────────────────
  const spawnNextPhoto = useCallback(() => {
    const targetSlot = nextSlotRef.current;
    const itemIndex  = nextItemRef.current;
    const newKey     = nextKeyRef.current++;

    nextSlotRef.current = (targetSlot + 1) % 3;
    nextItemRef.current = (itemIndex + 1) % activeItems.length;

    const nextItem = activeItems[itemIndex];

    setPool(prev =>
      prev.map(slot =>
        slot.slotId === targetSlot
          ? { ...slot, keyId: newKey, state: 'PRINTING', zIndex: 16, item: nextItem }
          : { ...slot, zIndex: Math.max(12, slot.zIndex - 1) }
      )
    );
    setPrintCount(c => c + 1);

    const t1 = setTimeout(() => {
      setPool(prev =>
        prev.map(slot =>
          slot.slotId === targetSlot && slot.keyId === newKey
            ? { ...slot, state: 'DEVELOPING', zIndex: 15 }
            : slot
        )
      );

      const t2 = setTimeout(() => {
        setPool(prev =>
          prev.map(slot =>
            slot.slotId === targetSlot && slot.keyId === newKey
              ? { ...slot, state: 'FALLING', zIndex: 14 }
              : slot
          )
        );

        const t3 = setTimeout(() => {
          setPool(prev =>
            prev.map(slot =>
              slot.slotId === targetSlot && slot.keyId === newKey
                ? { ...slot, state: 'HIDDEN', zIndex: 12 }
                : slot
            )
          );
        }, FALL_DURATION_MS);
        timersRef.current.push(t3);
      }, DEVELOP_DURATION_MS);
      timersRef.current.push(t2);
    }, PRINT_DURATION_MS);
    timersRef.current.push(t1);
  }, [activeItems]);

  // ─── Auto-print loop ────────────────────────────────────────────────────
  useEffect(() => {
    if (!autoPrint) return;
    const init = setTimeout(() => { if (isVisibleRef.current) spawnNextPhoto(); }, 1000);
    const loop = setInterval(() => { if (isVisibleRef.current) spawnNextPhoto(); }, SPAWN_INTERVAL_MS);
    return () => { clearTimeout(init); clearInterval(loop); };
  }, [autoPrint, spawnNextPhoto]);

  // ─── Manual shutter ────────────────────────────────────────────────────
  const handleShutterClick = useCallback(() => {
    setIsCueHidden(true);
    setIsShutterDepressed(true);
    setIsFlashing(true);

    // Cue hides temporarily during printing, then returns once the printed photo has emerged
    if (cueRestoreTimerRef.current) {
      clearTimeout(cueRestoreTimerRef.current);
    }
    cueRestoreTimerRef.current = setTimeout(() => {
      setIsCueHidden(false);
      cueRestoreTimerRef.current = null;
    }, 180 + PRINT_DURATION_MS);
    timersRef.current.push(cueRestoreTimerRef.current);

    const tShutter = setTimeout(() => {
      setIsShutterDepressed(false);
      setIsFlashing(false);
      spawnNextPhoto();
    }, 180);
    timersRef.current.push(tShutter);
  }, [spawnNextPhoto]);

  // ─── Motion variants ────────────────────────────────────────────────────
  // Physical print travel calibrated to camera slot geometry and gravitational settling:
  // HIDDEN: -100% → photo fully retracted behind upper camera body.
  // PRINTING: Emerges through rollers with subtle inertia, deceleration, and micro-gravitational settle at -10.5%.
  // DEVELOPING: Resting in slot at equilibrium with barely perceptible air float.
  // FALLING: Drops under gravity with air resistance pendulum drift and soft fade.
  const photoVariants = {
    hidden: {
      y: '-100%',
      x: 0,
      rotate: 0,
      opacity: 0,
      scale: 0.98,
      transition: { duration: 0.08 },
    },
    printing: {
      y: ['-100%', '-8.5%', '-11.5%', '-10.5%'],
      x: [0, -0.4, 0.6, -0.2, 0],
      rotate: [0, -0.45, 0.30, -0.10, 0.04],
      opacity: [0, 1, 1, 1],
      scale: [0.98, 1.002, 1.0],
      transition: {
        y:       { duration: PRINT_DURATION_MS / 1000, times: [0, 0.82, 0.93, 1], ease: [0.22, 1, 0.36, 1] },
        x:       { duration: PRINT_DURATION_MS / 1000, ease: 'easeInOut' },
        rotate:  { duration: PRINT_DURATION_MS / 1000, ease: 'easeInOut' },
        opacity: { duration: 0.4 },
        scale:   { duration: PRINT_DURATION_MS / 1000, ease: 'easeOut' },
      },
    },
    developing: {
      y: ['-10.5%', '-10.2%', '-10.5%'],
      x: 0,
      rotate: [0.04, -0.04, 0.04],
      opacity: 1,
      scale: 1.0,
      transition: {
        y:      { duration: DEVELOP_DURATION_MS / 1000, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' },
        rotate: { duration: DEVELOP_DURATION_MS / 1000, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' },
      },
    },
    falling: {
      y: '180%',
      x: [0, -8, 10, -5, 0],
      rotate: [0.04, -2.0, 1.5, -0.6],
      opacity: [1, 0.96, 0.72, 0.25, 0],
      scale: 0.96,
      transition: {
        y:       { duration: FALL_DURATION_MS / 1000, ease: [0.42, 0, 0.72, 1] },
        x:       { duration: FALL_DURATION_MS / 1000, ease: 'easeInOut' },
        rotate:  { duration: FALL_DURATION_MS / 1000, ease: 'easeInOut' },
        opacity: { duration: FALL_DURATION_MS / 1000, times: [0, 0.35, 0.65, 0.88, 1] },
        scale:   { duration: FALL_DURATION_MS / 1000, ease: 'easeIn' },
      },
    },
  };

  const imageVariants = {
    hidden:     { filter: 'blur(14px) grayscale(0.9) saturate(0.4)', opacity: 0.6,  transition: { duration: 0.08 } },
    printing:   { filter: 'blur(1.5px) grayscale(0.15) saturate(0.92)', opacity: 0.96, transition: { duration: PRINT_DURATION_MS / 1000, ease: 'easeInOut' } },
    developing: { filter: 'blur(0px) grayscale(0) saturate(1)',       opacity: 1,   transition: { duration: 2.5, ease: 'easeOut' } },
    falling:    { filter: 'blur(0px) grayscale(0) saturate(1)',       opacity: 1,   transition: { duration: FALL_DURATION_MS / 1000 } },
  };

  // ─── Reduced-motion fallback ────────────────────────────────────────────
  if (prefersReducedMotion) {
    const firstItem = activeItems[0];
    return (
      <div ref={rootRef} className={`${styles.root} ${className}`}>
        <ZigZagMask id={ZIGZAG_MASK_ID} teethCount={36} toothHeightPercent={0.8} />
        <CameraSlotMask maskId={SLOT_MASK_ID} clipId={SLOT_CLIP_ID} />
        <div className={styles.cameraStage}>
          <div className={styles.cameraGroundShadow} />
          <div className={styles.cameraTightShadow} />
          <img src="/assets/polaroid-camera.png" alt="Instant Camera" className={styles.cameraBack} />
          <div className={styles.cameraPrintLayer}>
            <div className={styles.slotFeedContainer}>
              <div className={styles.photoWrapper} style={{ transform: 'translateY(-10.5%)' }}>
                <div className={styles.paperAmbientShadow} />
                <div className={styles.paperContactShadow} />
                <div className={styles.printedPhotoCard}>
                  <div className={styles.photoImageFrame}>
                    <img src={firstItem.imageUrl} alt={firstItem.title} className={styles.photoImage} />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <img
            src="/assets/polaroid-camera.png"
            alt=""
            aria-hidden="true"
            className={styles.cameraFront}
            style={{
              clipPath: `url(#${SLOT_CLIP_ID})`,
              WebkitClipPath: `url(#${SLOT_CLIP_ID})`,
              mask: `url(#${SLOT_MASK_ID})`,
              WebkitMask: `url(#${SLOT_MASK_ID})`,
            }}
          />
        </div>
      </div>
    );
  }

  // ─── Full animated experience ───────────────────────────────────────────
  const activeCount = pool.filter(s => s.state !== 'HIDDEN').length;

  return (
    <div ref={rootRef} className={`${styles.root} ${className}`}>
      {/* SVG defs — ZigZag paper perforations mask */}
      <ZigZagMask id={ZIGZAG_MASK_ID} teethCount={36} toothHeightPercent={0.8} />
      {/* SVG defs — Camera slot hole mask for the front camera layer */}
      <CameraSlotMask maskId={SLOT_MASK_ID} clipId={SLOT_CLIP_ID} />

      <div
        className={styles.cameraStage}
        onPointerEnter={() => setIsCameraHovered(true)}
        onPointerLeave={() => setIsCameraHovered(false)}
      >
        {/* ── Layer 0: Ground Shadows ── */}
        <div className={styles.cameraGroundShadow} />
        <div className={styles.cameraTightShadow} />

        {/* ── Layer 1: Camera BACK (behind photos) ── */}
        <img
          src="/assets/polaroid-camera.png"
          alt="Polaroid OneStep 2 Instant Camera"
          className={styles.cameraBack}
          draggable={false}
        />

        {/* ── Layer 2: Print Layer — all active photos sandwiched between cameras ── */}
        <div className={styles.cameraPrintLayer}>
          <div className={styles.slotFeedContainer}>
            {pool.map(slot => {
              const isHidden = slot.state === 'HIDDEN';
              return (
                <motion.div
                  key={`slot-${slot.slotId}-${slot.keyId}`}
                  className={styles.photoWrapper}
                  variants={photoVariants}
                  initial="hidden"
                  animate={slot.state.toLowerCase()}
                  style={{ zIndex: slot.zIndex, pointerEvents: isHidden ? 'none' : 'auto' }}
                >
                  {/* Down-right cast shadow */}
                  <div className={styles.paperAmbientShadow} />
                  <div className={styles.paperContactShadow} />

                  {/* Instant film card (ZigZag-clipped) */}
                  <div className={styles.printedPhotoCard}>
                    <div className={styles.photoImageFrame}>
                      <motion.img
                        src={slot.item.imageUrl}
                        alt={slot.item.title}
                        className={styles.photoImage}
                        variants={imageVariants}
                        initial="hidden"
                        animate={slot.state.toLowerCase()}
                        draggable={false}
                      />
                      <div className={styles.photoGrain} />
                    </div>
                  </div>

                  {isDebugActive && <div className={styles.debugPhotoBounds} />}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* ── Layer 3: Camera FRONT (upper body + slot lip only; lower body clipped out) ── */}
        {/*
          The SVG clipPath/mask keeps ONLY the upper camera body & slot lip on this front layer.
          Everything below the slot is 100% transparent.
          Photos emerging from the slot sit in front of the BACK camera's lower black section
          and behind the FRONT camera's upper section.
        */}
        <img
          src="/assets/polaroid-camera.png"
          alt=""
          aria-hidden="true"
          className={styles.cameraFront}
          draggable={false}
          style={{
            clipPath: `url(#${SLOT_CLIP_ID})`,
            WebkitClipPath: `url(#${SLOT_CLIP_ID})`,
            mask: `url(#${SLOT_MASK_ID})`,
            WebkitMask: `url(#${SLOT_MASK_ID})`,
          }}
        />

        {/* ── Layer 4: Shutter button ── */}
        <button
          type="button"
          onClick={handleShutterClick}
          aria-label="Click shutter button to take photo and print"
          className={styles.shutterButtonHotspot}
          style={{
            transform: isShutterDepressed ? 'scale(0.92)' : 'scale(1)',
            transition: 'transform 120ms cubic-bezier(0.2, 0.8, 0.2, 1)',
          }}
        />

        {/* ── Hand-drawn Organic Camera Interaction Cue ── */}
        <CameraInteractionCue
          isHovered={isCameraHovered}
          isCueHidden={isCueHidden}
          onCueClick={handleShutterClick}
          shouldReduceMotion={prefersReducedMotion ?? false}
        />

        {/* ── Flash FX ── */}
        {isFlashing && (
          <motion.div
            className={styles.flashOverlay}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: [0, 1, 0], scale: [0.8, 1.4, 1.1] }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          />
        )}

        {/* ── Debug overlays (press 'D') ── */}
        {isDebugActive && (
          <>
            {/* RED = camera bounds */}
            <div className={styles.debugCameraBounds} title="Camera Bounds" />
            {/* BLUE = actual slot opening */}
            <div className={styles.debugSlotBounds} title="Print Slot Opening" />
            {/* YELLOW = insertion origin */}
            <div className={styles.debugOriginPoint} title="Slot Center / Insertion Origin" />
            <div className={styles.debugPanel}>
              <div><strong>SANDWICH TELEMETRY</strong></div>
              <div>PRINTS: {printCount}</div>
              <div>ACTIVE: {activeCount} / 3</div>
              {pool.map(s => (
                <div key={s.slotId} style={{ fontSize: '9px', opacity: s.state === 'HIDDEN' ? 0.4 : 1 }}>
                  SLOT {s.slotId + 1}: {s.state}
                </div>
              ))}
              <div style={{ marginTop: 4, borderTop: '1px solid rgba(0,255,100,0.2)', paddingTop: 4, fontSize: '9px' }}>
                SPAWN: 8.8s | PRINT: 6.8s | FALL: 5.0s
              </div>
              <button
                type="button"
                onClick={handleShutterClick}
                style={{ background: '#333', color: '#FFF', border: 'none', padding: '3px 6px', cursor: 'pointer', borderRadius: 3, marginTop: 2 }}
              >
                Manual Print
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default InstantCamera;

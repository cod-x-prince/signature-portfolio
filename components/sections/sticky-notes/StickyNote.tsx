"use client";

import React, { useState, useRef, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { setInteractiveDragActive } from '@/components/navigation/scrollOwnership';

export interface StickyNoteData {
  id: string;
  num: string;
  statement: string;
  elaboration: string;
  defaultRotation: number;
  bgColor: string;
  foldColor: string;
  size: { width: number; height: number };
}

export interface SafeBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface StickyNoteProps {
  data: StickyNoteData;
  storedPosition: { x: number; y: number };
  safeBounds: SafeBounds;
  zIndex: number;
  isActive: boolean;
  onBringToFront: (id: string) => void;
  onHoverStart: (id: string) => void;
  onHoverEnd: (id: string) => void;
  onPositionCommit: (id: string, finalX: number, finalY: number) => void;
}

export const StickyNote: React.FC<StickyNoteProps> = ({
  data,
  storedPosition,
  safeBounds,
  zIndex,
  isActive,
  onBringToFront,
  onHoverStart,
  onHoverEnd,
  onPositionCommit,
}) => {
  const noteRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Local active drag position and temporary physics state
  const [livePos, setLivePos] = useState({ x: storedPosition.x, y: storedPosition.y });
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [tilt, setTilt] = useState(0);
  const [magneticOffset, setMagneticOffset] = useState({ x: 0, y: 0 });

  const isDraggingRef = useRef(false);
  const startPointerRef = useRef({ x: 0, y: 0 });
  const startPosRef = useRef({ x: storedPosition.x, y: storedPosition.y });
  const lastPointerRef = useRef({ x: 0, y: 0, time: 0 });
  const livePosRef = useRef({ x: storedPosition.x, y: storedPosition.y });

  // Sync livePos with storedPosition when not actively dragging
  useEffect(() => {
    if (!isDraggingRef.current) {
      setLivePos(storedPosition);
      livePosRef.current = storedPosition;
    }
  }, [storedPosition]);

  // Cleanup interactive drag on unmount
  useEffect(() => {
    return () => {
      if (isDraggingRef.current) {
        setInteractiveDragActive(false);
      }
    };
  }, []);

  // ── Pointer Handlers ───────────────────────────────────────────────────────
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;

    onBringToFront(data.id);
    onHoverStart(data.id);

    startPointerRef.current = { x: e.clientX, y: e.clientY };
    startPosRef.current = { ...storedPosition };
    lastPointerRef.current = { x: e.clientX, y: e.clientY, time: performance.now() };
    isDraggingRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const dx = e.clientX - startPointerRef.current.x;
    const dy = e.clientY - startPointerRef.current.y;
    const dist = Math.hypot(dx, dy);

    // 1. If not yet dragging: test if movement crossed the 6px intentional drag threshold
    if (!isDraggingRef.current) {
      if (dist >= 6 && e.buttons === 1) {
        isDraggingRef.current = true;
        setIsDragging(true);
        setInteractiveDragActive(true);

        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
          // Fallback if pointer capture is unsupported
        }
      } else {
        // Micro magnetic hover pull when moving over note without dragging (1–2.5px max)
        if (!shouldReduceMotion && noteRef.current && e.buttons === 0) {
          const rect = noteRef.current.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;
          const relX = (e.clientX - centerX) / (rect.width / 2);
          const relY = (e.clientY - centerY) / (rect.height / 2);
          setMagneticOffset({
            x: Math.max(-2.5, Math.min(2.5, relX * 2.5)),
            y: Math.max(-2, Math.min(2, relY * 2)),
          });
        }
        return;
      }
    }

    // 2. Active Drag Movement
    if (isDraggingRef.current) {
      e.preventDefault();
      e.stopPropagation();

      const noteWidth = noteRef.current?.offsetWidth || data.size.width;
      const noteHeight = noteRef.current?.offsetHeight || data.size.height;

      const targetX = startPosRef.current.x + dx;
      const targetY = startPosRef.current.y + dy;

      const clampedX = Math.max(safeBounds.left, Math.min(safeBounds.right - noteWidth, targetX));
      const clampedY = Math.max(safeBounds.top, Math.min(safeBounds.bottom - noteHeight, targetY));

      // Calculate velocity-derived physical tilt (±2.5° to ±4.5°)
      if (!shouldReduceMotion) {
        const now = performance.now();
        const dt = Math.max(16, now - lastPointerRef.current.time);
        const vx = (e.clientX - lastPointerRef.current.x) / dt; // px/ms
        const targetTilt = Math.max(-4.5, Math.min(4.5, vx * 3.2));
        setTilt((prev) => prev * 0.7 + targetTilt * 0.3);
        lastPointerRef.current = { x: e.clientX, y: e.clientY, time: now };
      }

      livePosRef.current = { x: clampedX, y: clampedY };
      setLivePos({ x: clampedX, y: clampedY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      setIsDragging(false);
      setInteractiveDragActive(false);
      setTilt(0);

      try {
        if ((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) {
          (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
        }
      } catch {
        // Fallback
      }

      // COMMIT final user position permanently to parent store
      onPositionCommit(data.id, livePosRef.current.x, livePosRef.current.y);
    }
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    handlePointerUp(e);
  };

  const handlePointerEnter = () => {
    setIsHovered(true);
    onHoverStart(data.id);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    // Only reset temporary magnetic hover offset, NEVER the stored position
    setMagneticOffset({ x: 0, y: 0 });
    if (!isDraggingRef.current) {
      onHoverEnd(data.id);
    }
  };

  // ── Keyboard Accessibility (Arrow Keys Nudge) ──────────────────────────────
  const handleKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 24 : 8;
    let newX = storedPosition.x;
    let newY = storedPosition.y;
    let handled = false;

    if (e.key === 'ArrowLeft') {
      newX -= step;
      handled = true;
    } else if (e.key === 'ArrowRight') {
      newX += step;
      handled = true;
    } else if (e.key === 'ArrowUp') {
      newY -= step;
      handled = true;
    } else if (e.key === 'ArrowDown') {
      newY += step;
      handled = true;
    }

    if (handled) {
      e.preventDefault();
      e.stopPropagation();
      onBringToFront(data.id);
      onHoverStart(data.id);

      const noteWidth = noteRef.current?.offsetWidth || data.size.width;
      const noteHeight = noteRef.current?.offsetHeight || data.size.height;

      const clampedX = Math.max(safeBounds.left, Math.min(safeBounds.right - noteWidth, newX));
      const clampedY = Math.max(safeBounds.top, Math.min(safeBounds.bottom - noteHeight, newY));

      livePosRef.current = { x: clampedX, y: clampedY };
      setLivePos({ x: clampedX, y: clampedY });
      onPositionCommit(data.id, clampedX, clampedY);
    }
  };

  // Compute rotation angle combining default slant, velocity tilt, and resting state
  const currentRotation = isDragging
    ? data.defaultRotation + tilt
    : data.defaultRotation;

  // Active rendered position: stored/live position + temporary magnetic offset
  const renderX = livePos.x + magneticOffset.x;
  const renderY = livePos.y + magneticOffset.y;

  // Unclipped physical paper drop-shadow filter based on state
  const dropShadowFilter = isDragging
    ? 'drop-shadow(0 22px 34px rgba(25, 20, 16, 0.18)) drop-shadow(0 8px 14px rgba(25, 20, 16, 0.10))'
    : isHovered || isActive
      ? 'drop-shadow(0 10px 20px rgba(25, 20, 16, 0.11)) drop-shadow(0 3px 6px rgba(25, 20, 16, 0.07))'
      : 'drop-shadow(0 6px 14px rgba(25, 20, 16, 0.08)) drop-shadow(0 2px 4px rgba(25, 20, 16, 0.05))';

  return (
    <motion.div
      ref={noteRef}
      role="article"
      aria-label={`Sticky note: ${data.statement}`}
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={() => {
        onBringToFront(data.id);
        onHoverStart(data.id);
      }}
      onBlur={() => onHoverEnd(data.id)}
      onKeyDown={handleKeyDown}
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transform: `translate3d(${renderX}px, ${renderY}px, 0) rotate(${currentRotation}deg) scale(${isDragging ? 1.025 : isHovered ? 1.01 : 1})`,
        zIndex,
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        pointerEvents: 'auto',
        filter: dropShadowFilter,
        transition: isDragging
          ? 'none'
          : shouldReduceMotion
            ? 'none'
            : 'transform 260ms cubic-bezier(0.2, 0.9, 0.3, 1), filter 180ms ease-out',
      }}
      className="w-[215px] min-h-[215px] sm:w-[235px] sm:min-h-[235px] md:w-[245px] md:min-h-[245px] cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C8D45]/70 focus-visible:ring-offset-2"
    >
      {/* Physical Graphite Tack / Pin centered near top edge */}
      <div
        className="absolute -top-1.5 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex flex-col items-center"
        aria-hidden="true"
      >
        {/* Pin Head */}
        <div
          className="relative w-3.5 h-3.5 rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
          style={{
            background: 'radial-gradient(circle at 35% 35%, #585552 0%, #302E2C 60%, #1A1918 100%)',
          }}
        >
          {/* Micro Metallic Specular Highlight */}
          <div className="absolute top-[2px] left-[2px] w-1 h-1 rounded-full bg-white/40 blur-[0.3px]" />
        </div>
        {/* Micro Contact Shadow beneath pin */}
        <div className="w-3 h-1 bg-black/25 rounded-full blur-[0.6px] -mt-0.5" />
      </div>

      {/* Clipped Paper Writing Surface Layer */}
      <div
        style={{
          backgroundColor: data.bgColor,
          clipPath: 'polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)',
        }}
        className="relative w-full h-full pt-6 px-4 pb-4 sm:pt-7 sm:px-5 sm:pb-5 text-[#1A1A1A] border border-[#1A1A1A]/[0.06] rounded-[2px]"
      >
        {/* Top-Right Folded Corner Flap */}
        <div
          className="absolute top-0 right-0 w-[18px] h-[18px] pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 18 18"
            className="w-full h-full"
            style={{ filter: 'drop-shadow(-1px 1px 1px rgba(26, 26, 26, 0.12))' }}
          >
            <polygon
              points="0,0 18,18 0,18"
              fill={data.foldColor}
            />
            <line
              x1="0"
              y1="0"
              x2="18"
              y2="18"
              stroke="rgba(26, 26, 26, 0.08)"
              strokeWidth="0.75"
            />
          </svg>
        </div>

        {/* Embedded Paper Grain Micro-Texture */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.035] mix-blend-multiply"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <filter id={`paper-grain-${data.id}`}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="3"
              stitchTiles="stitch"
            />
            <feColorMatrix type="matrix" values="0 0 0 0 0.1   0 0 0 0 0.1   0 0 0 0 0.1  0 0 0 1 0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#paper-grain-${data.id})`} />
        </svg>

        {/* Primary Statement */}
        <h3 className="font-display text-[14.5px] sm:text-[15.5px] font-semibold tracking-tight text-[#1A1A1A] leading-[1.25] mb-2 pointer-events-none">
          {data.statement}
        </h3>

        {/* Elaboration Body */}
        <p className="font-sans text-[11.5px] sm:text-[12px] text-[#1A1A1A]/75 leading-[1.45] pointer-events-none">
          {data.elaboration}
        </p>
      </div>
    </motion.div>
  );
};

export default StickyNote;

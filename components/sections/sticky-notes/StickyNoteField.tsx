"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { StickyNote, StickyNoteData, SafeBounds } from './StickyNote';

const NOTES_DATA: StickyNoteData[] = [
  {
    id: 'note-01',
    num: '01',
    statement: 'You already show up.',
    elaboration:
      'You have no shortage of insights or willingness to speak on camera. You just need the post-production to match the quality and standard of your actual business.',
    defaultRotation: -1.5,
    bgColor: '#FAF6EE', // Warm ivory / linen
    foldColor: '#E9E2D2',
    size: { width: 235, height: 235 },
  },
  {
    id: 'note-02',
    num: '02',
    statement: 'You have ideas with real substance.',
    elaboration:
      'You don’t want cheap retention hacks or cringe viral hooks. You need someone who takes time to understand your market and audience before opening the timeline.',
    defaultRotation: 1.2,
    bgColor: '#FAF4DF', // Muted pale yellow
    foldColor: '#E8DEC0',
    size: { width: 245, height: 245 },
  },
  {
    id: 'note-03',
    num: '03',
    statement: 'You want a thinking partner.',
    elaboration:
      'Not a passive order-taker who needs endless hand-holding, but a sharp collaborator you can talk to about ideas, messaging, and visual direction.',
    defaultRotation: -0.8,
    bgColor: '#F9EFEA', // Soft dusty blush / pale warm pink
    foldColor: '#E8D5CE',
    size: { width: 235, height: 235 },
  },
  {
    id: 'note-04',
    num: '04',
    statement: 'You want post-production off your mind.',
    elaboration:
      'When you press “stop recording,” your job should be finished. A reliable, repeatable system handles the rest from raw footage to final delivery.',
    defaultRotation: 1.7,
    bgColor: '#EEF4EE', // Muted sage tint
    foldColor: '#D6E3D6',
    size: { width: 245, height: 245 },
  },
];

interface NotePlacement {
  x: number;
  y: number;
  hasUserPlaced: boolean;
}

interface StickyNoteFieldProps {
  onActiveNoteChange?: (activeNum: string | null) => void;
  className?: string;
}

// Deterministic default position calculator spanning the full section workspace
function computeDefaultPosition(
  index: number,
  width: number,
  height: number,
  noteWidth: number,
  noteHeight: number,
  safe: SafeBounds
): { x: number; y: number } {
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;

  if (isMobile) {
    const leftX = Math.max(safe.left, 16);
    const rightX = Math.max(leftX, width - noteWidth - 16);
    const usableH = Math.max(height, 860);

    switch (index) {
      case 0:
        return { x: leftX, y: Math.max(safe.top, 24) };
      case 1:
        return { x: rightX, y: Math.max(safe.top + 210, usableH * 0.28) };
      case 2:
        return { x: leftX + 8, y: Math.max(safe.top + 420, usableH * 0.54) };
      case 3:
      default:
        return { x: rightX - 6, y: Math.max(safe.top + 630, usableH * 0.78) };
    }
  }

  if (isTablet) {
    const rightX = Math.max(noteWidth + 20, width - noteWidth - 24);
    switch (index) {
      case 0:
        return { x: Math.max(safe.left, 24), y: Math.max(safe.top, height * 0.06) };
      case 1:
        return { x: rightX, y: Math.max(safe.top + 16, height * 0.08) };
      case 2:
        return { x: Math.max(safe.left + 20, 36), y: Math.min(safe.bottom - noteHeight, height * 0.62) };
      case 3:
      default:
        return { x: rightX - 20, y: Math.min(safe.bottom - noteHeight, height * 0.66) };
    }
  }

  // Desktop Full-Section Desk: Distributed in left, right, upper, and lower negative space
  const leftX1 = Math.max(safe.left + 24, width * 0.05);
  const leftX2 = Math.max(safe.left + 36, width * 0.08);
  const rightX1 = Math.min(safe.right - noteWidth - 24, width * 0.70);
  const rightX2 = Math.min(safe.right - noteWidth - 16, width * 0.67);

  switch (index) {
    case 0:
      return { x: leftX1, y: Math.max(safe.top + 20, height * 0.08) };
    case 1:
      return { x: rightX1, y: Math.max(safe.top + 28, height * 0.10) };
    case 2:
      return { x: leftX2, y: Math.min(safe.bottom - noteHeight - 24, height * 0.64) };
    case 3:
    default:
      return { x: rightX2, y: Math.min(safe.bottom - noteHeight - 20, height * 0.68) };
  }
}

export const StickyNoteField: React.FC<StickyNoteFieldProps> = ({
  onActiveNoteChange,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 1200, height: 800 });
  const [stackOrder, setStackOrder] = useState<string[]>(['note-01', 'note-02', 'note-03', 'note-04']);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const activeNoteIdRef = useRef<string | null>(null);

  // Authoritative user placement store (persists across hovers, re-renders, and section visibility)
  const [placements, setPlacements] = useState<Record<string, NotePlacement>>({});
  const placementsRef = useRef<Record<string, NotePlacement>>({});

  const isDesktop = dimensions.width >= 1024;
  const isMobile = dimensions.width < 768;

  const safeBounds: SafeBounds = {
    left: isMobile ? 12 : 24,
    top: isMobile ? 12 : 24,
    right: isDesktop ? dimensions.width - 84 : dimensions.width - (isMobile ? 12 : 24),
    bottom: dimensions.height - (isMobile ? 12 : 24),
  };

  // Measure full-section container dimensions
  const updateDimensions = useCallback(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const w = rect.width || (typeof window !== 'undefined' ? window.innerWidth : 1200);
      const h = rect.height || (typeof window !== 'undefined' ? window.innerHeight : 800);

      setDimensions({ width: w, height: h });

      // Update / clamp existing placements safely without resetting user positions
      const currentSafe: SafeBounds = {
        left: w < 768 ? 12 : 24,
        top: w < 768 ? 12 : 24,
        right: w >= 1024 ? w - 84 : w - (w < 768 ? 12 : 24),
        bottom: h - (w < 768 ? 12 : 24),
      };

      setPlacements((prev) => {
        const next: Record<string, NotePlacement> = {};

        NOTES_DATA.forEach((note, idx) => {
          const nw = w < 768 ? 215 : note.size.width;
          const nh = w < 768 ? 215 : note.size.height;
          const existing = prev[note.id] || placementsRef.current[note.id];

          if (existing && existing.hasUserPlaced) {
            // USER HAS MOVED THIS NOTE: strictly preserve their position, only clamping to screen boundary
            const clampedX = Math.max(currentSafe.left, Math.min(currentSafe.right - nw, existing.x));
            const clampedY = Math.max(currentSafe.top, Math.min(currentSafe.bottom - nh, existing.y));
            next[note.id] = { x: clampedX, y: clampedY, hasUserPlaced: true };
          } else {
            // UNMOVED DEFAULT NOTE: compute art-directed section coordinate
            const def = computeDefaultPosition(idx, w, h, nw, nh, currentSafe);
            next[note.id] = { x: def.x, y: def.y, hasUserPlaced: false };
          }
        });

        placementsRef.current = next;
        return next;
      });
    }
  }, []);

  useEffect(() => {
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    const observer = new ResizeObserver(updateDimensions);

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener('resize', updateDimensions);
      observer.disconnect();
    };
  }, [updateDimensions]);

  // Permanently commit user-placed position
  const handlePositionCommit = useCallback((id: string, finalX: number, finalY: number) => {
    const updatedPlacement = { x: finalX, y: finalY, hasUserPlaced: true };
    placementsRef.current[id] = updatedPlacement;
    setPlacements((prev) => ({
      ...prev,
      [id]: updatedPlacement,
    }));
  }, []);

  // Bring note to top of z-index stack
  const handleBringToFront = useCallback((id: string) => {
    setStackOrder((prev) => {
      const filtered = prev.filter((item) => item !== id);
      return [...filtered, id];
    });
  }, []);

  // Hover start & end tracking (for headline phrase underline)
  const handleHoverStart = useCallback(
    (id: string) => {
      activeNoteIdRef.current = id;
      setActiveNoteId(id);
      const note = NOTES_DATA.find((n) => n.id === id);
      onActiveNoteChange?.(note?.num || null);
    },
    [onActiveNoteChange]
  );

  const handleHoverEnd = useCallback(
    (id: string) => {
      if (activeNoteIdRef.current === id) {
        activeNoteIdRef.current = null;
        setActiveNoteId(null);
        onActiveNoteChange?.(null);
      }
    },
    [onActiveNoteChange]
  );

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Interactive sticky notes workspace spanning the entire section"
      className={`absolute inset-0 w-full h-full pointer-events-none select-none ${className}`}
    >
      {NOTES_DATA.map((note, index) => {
        const nw = isMobile ? 215 : note.size.width;
        const nh = isMobile ? 215 : note.size.height;

        const placement =
          placements[note.id] ||
          computeDefaultPosition(index, dimensions.width, dimensions.height, nw, nh, safeBounds);

        const zIndex = stackOrder.indexOf(note.id) + 12;
        const isActive = activeNoteId === note.id;

        return (
          <StickyNote
            key={note.id}
            data={note}
            storedPosition={{ x: placement.x, y: placement.y }}
            safeBounds={safeBounds}
            zIndex={zIndex}
            isActive={isActive}
            onBringToFront={handleBringToFront}
            onHoverStart={handleHoverStart}
            onHoverEnd={handleHoverEnd}
            onPositionCommit={handlePositionCommit}
          />
        );
      })}
    </div>
  );
};

export default StickyNoteField;

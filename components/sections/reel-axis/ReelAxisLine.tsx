"use client";

import React, { useRef, useEffect, useCallback, useMemo } from 'react';
import type { WorkItem } from '@/content/work';
import type { AxisElements } from './ReelAxisEngine';

interface ReelAxisLineProps {
  item: WorkItem;
  index: number;
  /** Vertical position of the axis line within the container (px) */
  positionY: number;
  /** Left offset where the ribbon field begins (px) */
  ribbonStartX: number;
  /** Width of the ribbon field (px) */
  ribbonWidth: number;
  /** Whether this axis is the currently active one */
  isActive: boolean;
  /** Formatted index number (e.g. "01") */
  indexLabel: string;
  /** Register axis DOM elements with the engine */
  onRegister: (index: number, elements: AxisElements) => void;
  /** Unregister from engine */
  onUnregister: (index: number) => void;
  /** Notify engine of measured unit width */
  onUnitWidth?: (index: number, width: number) => void;
  /** Pointer and keyboard handlers */
  onPointerEnter: (index: number) => void;
  onPointerLeave: (index: number) => void;
  onKeyDown: (index: number, event: React.KeyboardEvent) => void;
  onFocus: (index: number) => void;
}

interface RibbonUnitProps {
  indexLabel: string;
  item: WorkItem;
  isActive: boolean;
}

const RibbonUnit: React.FC<RibbonUnitProps> = React.memo(({ indexLabel, item, isActive }) => (
  <div className="inline-flex items-center gap-4 md:gap-6 px-20 md:px-28 select-none whitespace-nowrap min-w-[640px] md:min-w-[760px]">
    {/* Index Number & Strict Active Red Marker */}
    <div className="flex items-center gap-2">
      {isActive && (
        <span className="w-1.5 h-1.5 rounded-full bg-[#8C8D45] transition-opacity duration-200" />
      )}
      <span
        className={`font-mono text-xs tracking-wider transition-colors duration-200 ${
          isActive ? 'text-[#F1EEE7] font-semibold' : 'text-[#F1EEE7]/50'
        }`}
      >
        {indexLabel}
      </span>
    </div>

    {/* Project Title (High-contrast, quiet editorial font) */}
    <span
      className={`font-display text-sm sm:text-[15px] md:text-base font-semibold tracking-wide uppercase transition-all duration-200 ${
        isActive ? 'text-[#F1EEE7] font-bold' : 'text-[#F1EEE7]/85 group-hover:text-[#F1EEE7]'
      }`}
    >
      {item.title}
    </span>

    {/* Clean Middle Dot Separator */}
    <span className={`font-sans text-xs transition-colors duration-200 ${isActive ? 'text-[#F1EEE7]/35' : 'text-[#F1EEE7]/20'}`}>
      ·
    </span>

    {/* Single Compact Metadata Line */}
    <span
      className={`font-sans text-xs tracking-wide transition-colors duration-200 ${
        isActive ? 'text-[#F1EEE7]/80 font-medium' : 'text-[#F1EEE7]/55'
      }`}
    >
      {item.genre} · {item.role}
    </span>
  </div>
));

RibbonUnit.displayName = 'RibbonUnit';

export const ReelAxisLine: React.FC<ReelAxisLineProps> = ({
  item,
  index,
  positionY,
  ribbonStartX,
  ribbonWidth,
  isActive,
  indexLabel,
  onRegister,
  onUnregister,
  onUnitWidth,
  onPointerEnter,
  onPointerLeave,
  onKeyDown,
  onFocus,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);

  // Register DOM elements directly with the centralized RAF engine
  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;

    if (!root || !track) return;

    onRegister(index, { root, track });

    return () => {
      onUnregister(index);
    };
  }, [index, onRegister, onUnregister]);

  // Dynamically measure unit width for seamless loop calculation
  useEffect(() => {
    const measure = () => {
      if (measureRef.current) {
        const measured = measureRef.current.offsetWidth;
        if (measured > 50) {
          onUnitWidth?.(index, measured);
        }
      }
    };

    measure();

    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(measure);
    }

    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [index, item, onUnitWidth]);

  const handlePointerEnter = useCallback(() => {
    onPointerEnter(index);
  }, [index, onPointerEnter]);

  const handlePointerLeave = useCallback(() => {
    onPointerLeave(index);
  }, [index, onPointerLeave]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      onKeyDown(index, e);
    },
    [index, onKeyDown]
  );

  const handleFocus = useCallback(() => {
    onFocus(index);
  }, [index, onFocus]);

  // Render 3 repeating copies with generous unit width so only 1 copy is visible in the viewport at a time
  const repeatIndices = useMemo(() => [0, 1, 2], []);

  return (
    <div
      ref={rootRef}
      role="button"
      tabIndex={0}
      aria-pressed={isActive}
      aria-label={`View reel 0${index + 1}: ${item.title}`}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      data-cursor="open"
      className="absolute cursor-pointer select-none outline-none group focus-visible:ring-1 focus-visible:ring-off-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal overflow-hidden"
      style={{
        left: `${ribbonStartX}px`,
        width: `${ribbonWidth}px`,
        top: positionY - 17,
        height: 34,
        opacity: 0.58,
        transition: 'opacity 250ms ease',
        maskImage: 'linear-gradient(to right, transparent 0%, black 70px, black calc(100% - 70px), transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 70px, black calc(100% - 70px), transparent 100%)',
      }}
    >
      {/* Hidden Measurement Node for dynamic unitWidth calculation */}
      <div
        ref={measureRef}
        aria-hidden="true"
        className="absolute invisible pointer-events-none whitespace-nowrap opacity-0"
      >
        <RibbonUnit indexLabel={indexLabel} item={item} isActive={false} />
      </div>

      {/* Full-width continuous TextLoop track running within ribbon field */}
      <div
        ref={trackRef}
        className="absolute top-0 left-0 h-full flex items-center whitespace-nowrap will-change-transform"
      >
        {repeatIndices.map((k) => (
          <RibbonUnit key={k} indexLabel={indexLabel} item={item} isActive={isActive} />
        ))}
      </div>

      {/* Subtle Architectural Hairline Divider Underneath */}
      <div
        className={`absolute bottom-0 left-0 w-full h-[1px] transition-colors duration-200 pointer-events-none ${
          isActive ? 'bg-[#8C8D45]/70' : 'bg-line-dark/15 group-hover:bg-line-dark/30'
        }`}
      />
    </div>
  );
};

export default ReelAxisLine;

"use client";

import React, { useEffect, useRef } from 'react';

export const CustomBlendCursor: React.FC = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const posRef = useRef({ x: -100, y: -100 });
  const isHoveredRef = useRef(false);
  const isVisibleRef = useRef(false);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Disable custom cursor on coarse/touch devices
    const coarseQuery = window.matchMedia('(pointer: coarse)');
    if (coarseQuery.matches || 'ontouchstart' in window) {
      return;
    }

    const cursorEl = cursorRef.current;
    if (!cursorEl) return;

    let isSubordinated = false;
    let lastRenderedX = -9999;
    let lastRenderedY = -9999;
    let lastRenderedSize = -1;
    let lastRenderedOpacity = '';
    let isTicking = false;

    const renderCursor = () => {
      isTicking = false;
      if (!cursorEl) return;

      if (isVisibleRef.current) {
        const baseSize = isHoveredRef.current ? 18 : 12;
        const size = isSubordinated ? (isHoveredRef.current ? 10 : 5) : baseSize;
        const halfSize = size / 2;
        const targetX = posRef.current.x - halfSize;
        const targetY = posRef.current.y - halfSize;

        if (targetX !== lastRenderedX || targetY !== lastRenderedY) {
          cursorEl.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
          lastRenderedX = targetX;
          lastRenderedY = targetY;
        }

        if (size !== lastRenderedSize) {
          cursorEl.style.width = `${size}px`;
          cursorEl.style.height = `${size}px`;
          lastRenderedSize = size;
        }

        const opacityVal = isSubordinated ? '0.35' : '1';
        if (opacityVal !== lastRenderedOpacity) {
          cursorEl.style.opacity = opacityVal;
          cursorEl.style.display = 'block';
          lastRenderedOpacity = opacityVal;
        }
      } else {
        if (lastRenderedOpacity !== '0') {
          cursorEl.style.opacity = '0';
          cursorEl.style.display = 'none';
          lastRenderedOpacity = '0';
        }
      }
    };

    const requestCursorRender = () => {
      if (!isTicking) {
        isTicking = true;
        rafIdRef.current = requestAnimationFrame(renderCursor);
      }
    };

    const handleOverride = (e: Event) => {
      const custom = e as CustomEvent<{ active: boolean; type?: string }>;
      isSubordinated = !!custom.detail?.active;
      requestCursorRender();
    };

    window.addEventListener('section-cursor-override', handleOverride);

    // Apply cursor: none globally on desktop
    document.documentElement.classList.add('custom-cursor-active');

    const handlePointerMove = (e: PointerEvent) => {
      posRef.current = { x: e.clientX, y: e.clientY };
      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
      }

      // Check if hovering interactive target
      const target = e.target as HTMLElement | null;
      const isInteractive = !!target?.closest('a, button, [role="button"], input, textarea, select, [data-cursor], .editorial-nav-item');
      isHoveredRef.current = isInteractive;

      requestCursorRender();
    };

    const handlePointerLeave = () => {
      isVisibleRef.current = false;
      requestCursorRender();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      window.removeEventListener('section-cursor-override', handleOverride);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] rounded-full bg-white transition-[width,height] duration-150 ease-out will-change-transform"
      style={{
        width: '12px',
        height: '12px',
        opacity: 0,
        mixBlendMode: 'difference',
      }}
    />
  );
};

export default CustomBlendCursor;

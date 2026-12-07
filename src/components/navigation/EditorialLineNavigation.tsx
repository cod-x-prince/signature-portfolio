"use client";

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { editorialNavItems, type EditorialNavItem } from '@/content/navigation';
import { useActiveSection } from './useActiveSection';
import { ConnectWithMe } from './ConnectWithMe';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import './EditorialLineNavigation.css';

const SECTION_IDS = editorialNavItems.map((item) => item.sectionId);
const PROXIMITY_RADIUS = 140; // Radius (px) for vertical proximity falloff
const LERP_FACTOR = 0.18; // Gaussian/exponential interpolation smoothing factor

interface ItemState {
  currentShift: number;
  currentOpacity: number;
  currentIdxOpacity: number;
}

/**
 * Desktop floating right-rail navigation with Gaussian proximity shift and quick-connect modal.
 */
export const EditorialLineNavigation: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const [isWhoSheetOpen, setIsWhoSheetOpen] = useState(false);

  const { activeSection } = useActiveSection(SECTION_IDS);

  // Synchronize with HELLO identity sheet open/close state
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleWhoSheetChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ isOpen: boolean }>;
      if (customEvent.detail && typeof customEvent.detail.isOpen === 'boolean') {
        setIsWhoSheetOpen(customEvent.detail.isOpen);
      }
    };
    window.addEventListener('who-sheet-state-change', handleWhoSheetChange);
    return () => window.removeEventListener('who-sheet-state-change', handleWhoSheetChange);
  }, []);

  const containerRef = useRef<HTMLElement>(null);
  const itemsRef = useRef<Map<number, HTMLAnchorElement>>(new Map());
  const rafIdRef = useRef<number | null>(null);
  const mousePosRef = useRef<{ x: number; y: number } | null>(null);
  const isPointerActiveRef = useRef<boolean>(false);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const scrollDebounceRef = useRef<NodeJS.Timeout | null>(null);

  // Smart floating scroll-activity detection (disappears rightward while scrolling, returns when still)
  useEffect(() => {
    if (shouldReduceMotion || typeof window === 'undefined') return;

    const handleScrollActivity = () => {
      setIsScrolling(true);

      if (scrollDebounceRef.current) {
        clearTimeout(scrollDebounceRef.current);
      }

      // Transition back to STILL after 350ms of no scrolling
      scrollDebounceRef.current = setTimeout(() => {
        setIsScrolling(false);
      }, 350);
    };

    // Native window listeners (scroll, wheel, touchmove)
    window.addEventListener('scroll', handleScrollActivity, { passive: true });
    window.addEventListener('wheel', handleScrollActivity, { passive: true });
    window.addEventListener('touchmove', handleScrollActivity, { passive: true });

    return () => {
      if (scrollDebounceRef.current) {
        clearTimeout(scrollDebounceRef.current);
      }
      window.removeEventListener('scroll', handleScrollActivity);
      window.removeEventListener('wheel', handleScrollActivity);
      window.removeEventListener('touchmove', handleScrollActivity);
    };
  }, [shouldReduceMotion]);

  const isInWorkSection = activeSection === 'work' && !isWhoSheetOpen;
  const isLightSurface = isInWorkSection;
  const isHidden = isScrolling || isInWorkSection;
  const isHiddenRef = useRef<boolean>(isHidden);

  const itemCenterYMapRef = useRef<Map<number, number>>(new Map());

  // Per-item interpolated state for fluid 60fps RAF loop
  const statesRef = useRef<Map<number, ItemState>>(
    new Map(
      editorialNavItems.map((item) => {
        const isInitActive = item.sectionId === 'intro';
        return [
          item.index,
          {
            currentShift: isInitActive ? 8 : 0,
            currentOpacity: isInitActive ? 1.0 : 0.45,
            currentIdxOpacity: isInitActive ? 1.0 : 0.40,
          },
        ];
      })
    )
  );

  // Active state refs to allow animation loop to read latest state without effect re-subscription
  const activeSectionRef = useRef(activeSection);
  const hoveredIndexRef = useRef(hoveredIndex);
  const isWhoSheetOpenRef = useRef(isWhoSheetOpen);

  useEffect(() => {
    isHiddenRef.current = isHidden;
    activeSectionRef.current = activeSection;
    hoveredIndexRef.current = hoveredIndex;
    isWhoSheetOpenRef.current = isWhoSheetOpen;
  }, [isHidden, activeSection, hoveredIndex, isWhoSheetOpen]);

  const isRunningRef = useRef(true);
  const animateRef = useRef<() => void>(() => {});

  // Master single RAF wake dispatcher — strictly prevents duplicate RAF queues
  const requestTick = useCallback(() => {
    if (rafIdRef.current === null && isRunningRef.current) {
      rafIdRef.current = requestAnimationFrame(() => animateRef.current());
    }
  }, []);

  // Single performant event-driven animation loop with robust settling & sleep
  useEffect(() => {
    if (shouldReduceMotion || typeof window === 'undefined') return;
    if (window.innerWidth < 1024 || window.matchMedia('(pointer: coarse)').matches) return;

    isRunningRef.current = true;

    const updateItemPositions = () => {
      editorialNavItems.forEach((item) => {
        const el = itemsRef.current.get(item.index);
        if (el) {
          const rect = el.getBoundingClientRect();
          itemCenterYMapRef.current.set(item.index, (rect.top + rect.bottom) / 2);
        }
      });
    };

    // Initial position measurement and static baseline DOM write
    updateItemPositions();
    editorialNavItems.forEach((item) => {
      const el = itemsRef.current.get(item.index);
      const state = statesRef.current.get(item.index);
      if (el && state) {
        el.style.setProperty('--item-shift', `${state.currentShift.toFixed(2)}px`);
        el.style.setProperty('--item-opacity', state.currentOpacity.toFixed(3));
        el.style.setProperty('--item-idx-opacity', state.currentIdxOpacity.toFixed(3));
      }
    });

    const animate = () => {
      rafIdRef.current = null;
      if (!isRunningRef.current) return;

      if (isHiddenRef.current) {
        return;
      }

      const mousePos = mousePosRef.current;
      const isCoarse = window.matchMedia('(pointer: coarse)').matches;
      const currentActiveSection = activeSectionRef.current;
      const currentHoveredIndex = hoveredIndexRef.current;
      const currentWhoSheetOpen = isWhoSheetOpenRef.current;

      let hasUnsettledValues = false;

      editorialNavItems.forEach((item) => {
        const el = itemsRef.current.get(item.index);
        const state = statesRef.current.get(item.index);
        if (!el || !state) return;

        const isActive = currentWhoSheetOpen
          ? item.sectionId === 'about'
          : currentActiveSection === item.sectionId;
        const isDirectlyHovered = currentHoveredIndex === item.index;

        // Base target values determined by persistent active scroll state
        const baseActiveShift = isActive ? 8 : isDirectlyHovered ? 6 : 0;
        const baseActiveOpacity = isActive ? 1.0 : isDirectlyHovered ? 0.95 : 0.45;
        const baseActiveIdxOpacity = isActive ? 1.0 : isDirectlyHovered ? 0.95 : 0.40;

        // Proximity calculation relative to cursor (using pre-cached Y-center)
        let proximityEffect = 0;
        if (mousePos && !isCoarse && isPointerActiveRef.current) {
          let itemCenterY = itemCenterYMapRef.current.get(item.index);
          if (itemCenterY === undefined) {
            const rect = el.getBoundingClientRect();
            itemCenterY = (rect.top + rect.bottom) / 2;
            itemCenterYMapRef.current.set(item.index, itemCenterY);
          }
          const distY = Math.abs(mousePos.y - itemCenterY);

          if (distY < PROXIMITY_RADIUS) {
            const rawProgress = 1 - distY / PROXIMITY_RADIUS;
            proximityEffect = rawProgress * rawProgress; // Quadratic falloff
          }
        }

        // Mathematical combination: active state + proximity effect + direct hover
        const targetShift = Math.min(16, baseActiveShift + proximityEffect * 8);
        const targetOpacity = Math.min(1.0, baseActiveOpacity + proximityEffect * 0.45);
        const targetIdxOpacity = Math.min(1.0, baseActiveIdxOpacity + proximityEffect * 0.45);

        const diffShift = Math.abs(targetShift - state.currentShift);
        const diffOpacity = Math.abs(targetOpacity - state.currentOpacity);
        const diffIdxOpacity = Math.abs(targetIdxOpacity - state.currentIdxOpacity);

        // Robust settling check with sub-pixel / sub-percent epsilon
        if (diffShift > 0.01 || diffOpacity > 0.001 || diffIdxOpacity > 0.001) {
          hasUnsettledValues = true;
          // Smooth Lerp Interpolation
          state.currentShift += (targetShift - state.currentShift) * LERP_FACTOR;
          state.currentOpacity += (targetOpacity - state.currentOpacity) * LERP_FACTOR;
          state.currentIdxOpacity += (targetIdxOpacity - state.currentIdxOpacity) * LERP_FACTOR;
        } else {
          // Snapped cleanly to resting target
          state.currentShift = targetShift;
          state.currentOpacity = targetOpacity;
          state.currentIdxOpacity = targetIdxOpacity;
        }

        // Apply style directly to DOM elements (ZERO React re-renders during tracking)
        el.style.setProperty('--item-shift', `${state.currentShift.toFixed(2)}px`);
        el.style.setProperty('--item-opacity', state.currentOpacity.toFixed(3));
        el.style.setProperty('--item-idx-opacity', state.currentIdxOpacity.toFixed(3));
      });

      // While pointer is actively moving, continue ticking to track velocity & position
      if (isPointerActiveRef.current && mousePosRef.current && !isCoarse) {
        hasUnsettledValues = true;
      }

      // Schedule next frame ONLY if values are actively animating; otherwise SLEEP
      if (hasUnsettledValues && isRunningRef.current) {
        rafIdRef.current = requestAnimationFrame(() => animateRef.current());
      }
    };

    animateRef.current = animate;

    // Pointer move listener on window
    const handlePointerMove = (e: PointerEvent) => {
      mousePosRef.current = { x: e.clientX, y: e.clientY };
      isPointerActiveRef.current = true;
      requestTick();

      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        isPointerActiveRef.current = false;
        requestTick(); // Wake once to let proximity falloff settle back to base values
      }, 2500);
    };

    const handlePointerLeave = () => {
      isPointerActiveRef.current = false;
      mousePosRef.current = null;
      requestTick(); // Wake once to settle back to resting base state
    };

    const handleResize = () => {
      updateItemPositions();
      requestTick();
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    // Initial tick to synchronize initial state
    requestTick();

    return () => {
      isRunningRef.current = false;
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [shouldReduceMotion, requestTick]);

  // Wake on active section, hover, who sheet, or visibility changes
  useEffect(() => {
    activeSectionRef.current = activeSection;
    hoveredIndexRef.current = hoveredIndex;
    isWhoSheetOpenRef.current = isWhoSheetOpen;
    requestTick();
  }, [activeSection, hoveredIndex, isWhoSheetOpen, requestTick]);

  useEffect(() => {
    if (!isHidden) {
      requestTick();
    }
  }, [isHidden, requestTick]);

  // Click & Navigation Controller
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, item: EditorialNavItem) => {
    e.preventDefault();

    // 1. Target element lookup
    const el = document.getElementById(item.sectionId) ||
      (item.sectionId === 'intro' ? document.getElementById('hero-you-me') : null);

    if (el) {
      scrollTo(el, { duration: 1.2 });
      history.pushState(null, '', `/#${item.sectionId}`);
    } else if (item.sectionId === 'about') {
      window.dispatchEvent(new CustomEvent('open-hello-sheet'));
      history.pushState(null, '', `/#about`);
    } else if (item.sectionId === 'intro') {
      scrollTo(0, { duration: 1.2 });
      history.pushState(null, '', `/#intro`);
    }
  };

  return (
    <motion.aside
      ref={containerRef}
      initial={{ opacity: 0, x: 80 }}
      animate={{
        opacity: isInWorkSection ? 0 : shouldReduceMotion ? 1 : isScrolling ? 0 : 1,
        x: isInWorkSection ? 80 : shouldReduceMotion ? 0 : isScrolling ? 80 : 0,
      }}
      transition={{
        duration: isHidden ? 0.35 : 0.55,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{
        position: 'fixed',
        right: 'clamp(24px, 3.2vw, 56px)',
        top: '50%',
        transform: 'translateY(-50%)',
        pointerEvents: isHidden || isWhoSheetOpen ? 'none' : 'auto',
      }}
      className="z-40 hidden lg:flex flex-col select-none items-end"
      aria-label="Editorial Spatial Wayfinding Index"
    >
      <nav
        className={`relative editorial-line-nav flex flex-col items-end ${
          isLightSurface ? 'is-light-surface' : ''
        }`}
      >
        <div className="flex flex-col py-1 items-end">
          {editorialNavItems.map((item) => {
            const isActive = isWhoSheetOpen
              ? item.sectionId === 'about'
              : activeSection === item.sectionId;
            const hrefTarget = `/#${item.sectionId}`;

            return (
              <a
                key={item.index}
                ref={(node) => {
                  if (node) itemsRef.current.set(item.index, node);
                  else itemsRef.current.delete(item.index);
                }}
                href={hrefTarget}
                onClick={(e) => handleClick(e, item)}
                onMouseEnter={() => setHoveredIndex(item.index)}
                onMouseLeave={() => setHoveredIndex(null)}
                aria-label={`${item.num} ${item.label}`}
                aria-current={isActive ? 'page' : undefined}
                data-cursor="open"
                className={`editorial-nav-item ${isActive ? 'is-active' : ''}`}
                style={{
                  opacity: shouldReduceMotion ? (isActive ? 1 : 0.45) : isActive ? 1 : 0.45,
                }}
              >
                {/* Text, Active Dot Indicator, and Index Numeral */}
                <div
                  className="editorial-nav-content"
                  style={{
                    transform: shouldReduceMotion
                      ? isActive
                        ? 'translateX(-8px)'
                        : 'translateX(0px)'
                      : `translateX(${isActive ? '-8px' : '0px'})`,
                  }}
                >
                  <span className="editorial-nav-dot" aria-hidden="true" />
                  <span className="editorial-nav-index">{item.num}</span>
                  <span className="editorial-nav-label">{item.label}</span>
                </div>
              </a>
            );
          })}

          {/* Persistent Integrated Phase 2 Action: CONNECT WITH ME */}
          <div className="mt-4 pt-1 flex flex-col items-end">
            <ConnectWithMe
              variant="line-nav"
              surface={isLightSurface ? 'light' : 'dark'}
            />
          </div>
        </div>
      </nav>
    </motion.aside>
  );
};

export default EditorialLineNavigation;

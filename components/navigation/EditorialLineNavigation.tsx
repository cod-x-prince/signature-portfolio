"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { editorialNavItems, EditorialNavItem } from '@/content/navigation';
import { useActiveSection } from './useActiveSection';
import { ConnectWithMe } from './ConnectWithMe';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import './EditorialLineNavigation.css';

const SECTION_IDS = editorialNavItems.map((item) => item.sectionId);
const PROXIMITY_RADIUS = 140; // Radius (px) for vertical proximity falloff
const LERP_FACTOR = 0.18; // Interpolation smoothing factor

interface ItemState {
  currentShift: number;
  currentOpacity: number;
  currentIdxOpacity: number;
}

export const EditorialLineNavigation: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const { scrollTo, lenis } = useSmoothScroll();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const [isWhoSheetOpen, setIsWhoSheetOpen] = useState(false);

  const { activeSection } = useActiveSection(SECTION_IDS);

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

    // 1. Lenis smooth scroll event listener
    if (lenis) {
      lenis.on('scroll', handleScrollActivity);
    }

    // 2. Native window listeners (scroll, wheel, touchmove)
    window.addEventListener('scroll', handleScrollActivity, { passive: true });
    window.addEventListener('wheel', handleScrollActivity, { passive: true });
    window.addEventListener('touchmove', handleScrollActivity, { passive: true });

    return () => {
      if (lenis) {
        lenis.off('scroll', handleScrollActivity);
      }
      if (scrollDebounceRef.current) {
        clearTimeout(scrollDebounceRef.current);
      }
      window.removeEventListener('scroll', handleScrollActivity);
      window.removeEventListener('wheel', handleScrollActivity);
      window.removeEventListener('touchmove', handleScrollActivity);
    };
  }, [lenis, shouldReduceMotion]);

  const isWorkSection = activeSection === 'work' || pathname === '/work';
  const isHidden = isWorkSection || isScrolling;
  const isHiddenRef = useRef<boolean>(isHidden);
  isHiddenRef.current = isHidden;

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

  // Single performant animation loop for smooth proximity, hover, and active transitions
  useEffect(() => {
    if (shouldReduceMotion || typeof window === 'undefined') return;
    if (window.innerWidth < 1024 || window.matchMedia('(pointer: coarse)').matches) return;

    let isRunning = true;

    const updateItemPositions = () => {
      editorialNavItems.forEach((item) => {
        const el = itemsRef.current.get(item.index);
        if (el) {
          const rect = el.getBoundingClientRect();
          itemCenterYMapRef.current.set(item.index, (rect.top + rect.bottom) / 2);
        }
      });
    };

    // Initial position measurement
    updateItemPositions();

    const animate = () => {
      if (!isRunning) return;

      if (isHiddenRef.current) {
        rafIdRef.current = requestAnimationFrame(animate);
        return;
      }

      const mousePos = mousePosRef.current;
      const isCoarse = window.matchMedia('(pointer: coarse)').matches;

      editorialNavItems.forEach((item) => {
        const el = itemsRef.current.get(item.index);
        const state = statesRef.current.get(item.index);
        if (!el || !state) return;

        const isActive = activeSection === item.sectionId;
        const isDirectlyHovered = hoveredIndex === item.index;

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

        // Smooth Lerp Interpolation
        state.currentShift += (targetShift - state.currentShift) * LERP_FACTOR;
        state.currentOpacity += (targetOpacity - state.currentOpacity) * LERP_FACTOR;
        state.currentIdxOpacity += (targetIdxOpacity - state.currentIdxOpacity) * LERP_FACTOR;

        // Apply style directly to DOM elements (ZERO React re-renders during tracking)
        el.style.setProperty('--item-shift', `${state.currentShift.toFixed(2)}px`);
        el.style.setProperty('--item-opacity', state.currentOpacity.toFixed(3));
        el.style.setProperty('--item-idx-opacity', state.currentIdxOpacity.toFixed(3));
      });

      rafIdRef.current = requestAnimationFrame(animate);
    };

    rafIdRef.current = requestAnimationFrame(animate);

    // Pointer move listener on window
    const handlePointerMove = (e: PointerEvent) => {
      mousePosRef.current = { x: e.clientX, y: e.clientY };
      isPointerActiveRef.current = true;

      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        isPointerActiveRef.current = false;
      }, 2500);
    };

    const handlePointerLeave = () => {
      isPointerActiveRef.current = false;
      mousePosRef.current = null;
    };

    window.addEventListener('resize', updateItemPositions, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      isRunning = false;
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      window.removeEventListener('resize', updateItemPositions);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [activeSection, hoveredIndex, shouldReduceMotion]);

  // Click & Navigation Controller
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, item: EditorialNavItem) => {
    // 1. If currently on homepage ('/'):
    if (pathname === '/') {
      e.preventDefault();
      const el = document.getElementById(item.sectionId);
      if (el) {
        scrollTo(el, { duration: 1.2 });
        history.pushState(null, '', `/#${item.sectionId}`);
      }
      return;
    }

    // 2. If already on this item's specific subpage (e.g. on /work and clicked WORK):
    if (pathname === item.route) {
      e.preventDefault();
      scrollTo(0, { duration: 1.0 });
      return;
    }

    // 3. Navigating to homepage section from a subpage:
    if (item.route === '/') {
      e.preventDefault();
      router.push(`/#${item.sectionId}`);
      return;
    }

    // 4. Standard Next.js route transition to another subpage
    e.preventDefault();
    router.push(item.route);
  };

  return (
    <motion.aside
      ref={containerRef}
      initial={{ opacity: 0, x: 80 }}
      animate={{
        opacity: isWorkSection ? 0 : shouldReduceMotion ? 1 : isScrolling ? 0 : 1,
        x: isWorkSection ? 80 : shouldReduceMotion ? 0 : isScrolling ? 80 : 0,
      }}
      transition={{
        duration: isScrolling ? 0.35 : 0.55,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{
        position: 'fixed',
        right: 'clamp(24px, 3.2vw, 56px)',
        top: '50%',
        transform: 'translateY(-50%)',
        mixBlendMode: 'difference',
        pointerEvents: isHidden ? 'none' : 'auto',
      }}
      className="z-40 hidden lg:flex flex-col select-none items-end"
      aria-label="Editorial Spatial Wayfinding Index"
    >
      <nav className="relative editorial-line-nav flex flex-col items-end">
        <div className="flex flex-col py-1 items-end">
          {editorialNavItems.map((item) => {
            const isActive = activeSection === item.sectionId || (item.index === 0 && isWhoSheetOpen);
            // Proper href destination based on route context
            const hrefTarget =
              pathname === '/' ? `#${item.sectionId}` : item.route === '/' ? `/#${item.sectionId}` : item.route;

            return (
              <Link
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
                {/* Text and Index Numeral (translates leftward) */}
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
                  <span className="editorial-nav-index">{item.num}</span>
                  <span className="editorial-nav-label">{item.label}</span>
                </div>
              </Link>
            );
          })}

          {/* Persistent Integrated Phase 2 Action: CONNECT WITH ME */}
          <div className="mt-4 pt-1 flex flex-col items-end">
            <ConnectWithMe variant="line-nav" />
          </div>
        </div>
      </nav>
    </motion.aside>
  );
};

export default EditorialLineNavigation;

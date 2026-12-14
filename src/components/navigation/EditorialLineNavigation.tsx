"use client";

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { editorialNavItems, type EditorialNavItem } from '@/content/navigation';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useActiveSection } from './useActiveSection';
import { BracedTwistLabel } from './BracedTwistLabel';
import { ConnectWithMe } from './ConnectWithMe';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import './EditorialLineNavigation.css';

const SECTION_IDS = editorialNavItems.map((item) => item.sectionId);

interface EditorialLineNavigationProps {
  isHandoffComplete?: boolean;
}

/**
 * Desktop floating right-rail navigation using mix-blend-mode: difference silver ink,
 * full-height equal distribution, square-brace expansion, per-letter 3D twist, and HELLO-sheet fade.
 */
export const EditorialLineNavigation: React.FC<EditorialLineNavigationProps> = ({
  isHandoffComplete = true,
}) => {
  const { scrollTo } = useSmoothScroll();
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [isWhoSheetOpen, setIsWhoSheetOpen] = useState(false);
  const [glitchingId, setGlitchingId] = useState<string | null>(null);
  const glitchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { activeSection } = useActiveSection(SECTION_IDS);

  useEffect(() => {
    return () => {
      if (glitchTimerRef.current) clearTimeout(glitchTimerRef.current);
    };
  }, []);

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

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, item: EditorialNavItem) => {
    e.preventDefault();

    if (typeof window !== 'undefined') {
      if (glitchTimerRef.current) clearTimeout(glitchTimerRef.current);
      setGlitchingId(null);
      window.requestAnimationFrame(() => {
        setGlitchingId(item.sectionId);
        glitchTimerRef.current = setTimeout(() => {
          setGlitchingId(null);
        }, 440);
      });
    }

    const el =
      document.getElementById(item.sectionId) ||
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

  const renderNavItems = () => (
    <>
      {editorialNavItems.map((item) => {
        const isActive = activeSection === item.sectionId;
        const hrefTarget = `/#${item.sectionId}`;

        return (
          <a
            key={item.index}
            href={hrefTarget}
            onClick={(e) => handleClick(e, item)}
            tabIndex={isWhoSheetOpen ? -1 : 0}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
            data-cursor="open"
            className={`editorial-nav-item ${isActive ? 'is-active' : ''} ${glitchingId === item.sectionId ? 'is-glitching' : ''}`}
          >
            <span className="editorial-nav-inner">
              <span className="editorial-nav-brace editorial-nav-brace-left" aria-hidden="true">
                [
              </span>
              <span className="editorial-nav-content">
                <BracedTwistLabel label={item.label} />
              </span>
              <span className="editorial-nav-brace editorial-nav-brace-right" aria-hidden="true">
                ]
              </span>
            </span>
          </a>
        );
      })}

      {/* Persistent Integrated Action: CONNECT (matching braced silver style & equal distribution) */}
      <ConnectWithMe variant="line-nav" tabIndex={isWhoSheetOpen ? -1 : 0} />
    </>
  );

  return (
    <>
      {/* Desktop right-rail spatial index (>= 1024px) */}
      <aside
        style={{
          position: 'fixed',
          right: 0,
          top: 0,
          bottom: 0,
          height: '100dvh',
          padding: 0,
          mixBlendMode: 'difference',
          pointerEvents: 'auto',
        }}
        className="z-40 hidden lg:flex flex-col select-none items-end"
        aria-label="Editorial Spatial Wayfinding Index"
      >
        <motion.nav
          className="editorial-line-nav h-full"
          initial={shouldReduceMotion ? { opacity: 0 } : { x: 36, opacity: 0 }}
          animate={
            isHandoffComplete
              ? { x: 0, opacity: 1 }
              : shouldReduceMotion
              ? { opacity: 0 }
              : { x: 36, opacity: 0 }
          }
          transition={{
            duration: shouldReduceMotion ? 0.25 : 0.75,
            delay: isHandoffComplete ? 0.1 : 0,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <div className="editorial-nav-list">
            {renderNavItems()}
          </div>
        </motion.nav>
      </aside>

      {/* Mobile bottom horizontal navigation bar (< 1024px) */}
      <aside
        style={{
          mixBlendMode: 'difference',
        }}
        className="fixed inset-x-0 bottom-0 z-40 flex lg:hidden justify-center pointer-events-none select-none pt-3 pb-[max(8px,env(safe-area-inset-bottom,0px))] px-1.5"
        aria-label="Mobile Navigation"
      >
        <motion.nav
          className="editorial-line-nav-mobile w-full pointer-events-none"
          initial={shouldReduceMotion ? { opacity: 0 } : { y: 36, opacity: 0 }}
          animate={
            isHandoffComplete
              ? { y: 0, opacity: 1 }
              : shouldReduceMotion
              ? { opacity: 0 }
              : { y: 36, opacity: 0 }
          }
          transition={{
            duration: shouldReduceMotion ? 0.25 : 0.75,
            delay: isHandoffComplete ? 0.1 : 0,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <div className="editorial-nav-list-mobile pointer-events-auto">
            {renderNavItems()}
          </div>
        </motion.nav>
      </aside>
    </>
  );
};

export default EditorialLineNavigation;

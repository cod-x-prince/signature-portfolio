"use client";

import React, { useEffect, useState } from 'react';
import { editorialNavItems, type EditorialNavItem } from '@/content/navigation';
import { useActiveSection } from './useActiveSection';
import { BracedTwistLabel } from './BracedTwistLabel';
import { ConnectWithMe } from './ConnectWithMe';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import './EditorialLineNavigation.css';

const SECTION_IDS = editorialNavItems.map((item) => item.sectionId);

/**
 * Desktop floating right-rail navigation using mix-blend-mode: difference silver ink,
 * full-height equal distribution, square-brace expansion, per-letter 3D twist, and HELLO-sheet fade.
 */
export const EditorialLineNavigation: React.FC = () => {
  const { scrollTo } = useSmoothScroll();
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

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, item: EditorialNavItem) => {
    e.preventDefault();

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

  return (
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
      <nav className="editorial-line-nav h-full">
        <div className="editorial-nav-list">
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
                className={`editorial-nav-item ${isActive ? 'is-active' : ''}`}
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
        </div>
      </nav>
    </aside>
  );
};

export default EditorialLineNavigation;

import React, { useState, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MenuOverlay } from './MenuOverlay';

export const FloatingNavigation: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const handleCloseMenu = () => {
    setIsMenuOpen(false);
    triggerRef.current?.focus();
  };

  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (window.location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      <motion.header
        initial={shouldReduceMotion ? { y: 0 } : { y: '-100%' }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        className="fixed top-6 left-0 right-0 z-30 px-6 sm:px-10 md:px-14 lg:px-16 pointer-events-none"
      >
        <div className="mx-auto flex w-full items-center justify-between">
          {/* Left: Quiet HOME Navigation Control */}
          <Link
            to="/"
            onClick={handleHomeClick}
            data-cursor="home"
            className="pointer-events-auto font-sans text-xs tracking-[0.2em] font-medium text-off-white/70 hover:text-off-white transition-opacity uppercase focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-off-white/40"
          >
            HOME
          </Link>

          {/* Right: Quiet MENU Trigger with Subtle Hover Affordance */}
          <button
            ref={triggerRef}
            onClick={() => setIsMenuOpen(true)}
            data-cursor="open"
            aria-label="Open Navigation Menu"
            aria-expanded={isMenuOpen}
            className="group pointer-events-auto font-sans text-xs tracking-[0.2em] font-medium text-off-white/70 hover:text-off-white transition-all uppercase flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-off-white/40"
          >
            <span>MENU</span>
            <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 text-off-white/50 group-hover:text-off-white">
              →
            </span>
          </button>
        </div>
      </motion.header>

      <MenuOverlay isOpen={isMenuOpen} onClose={handleCloseMenu} />
    </>
  );
};

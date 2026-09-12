"use client";

import React, { useState, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MenuOverlay } from './MenuOverlay';

export const FloatingNavigation: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const handleCloseMenu = () => {
    setIsMenuOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <>
      {/* Mobile-only menu trigger button at top right (hidden on lg desktop where EditorialLineNavigation is authoritative) */}
      <motion.div
        initial={shouldReduceMotion ? { y: 0 } : { y: '-100%' }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        style={{ mixBlendMode: 'difference' }}
        className="fixed top-6 right-6 sm:right-8 z-30 lg:hidden pointer-events-auto flex items-center"
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setIsMenuOpen(true)}
          data-cursor="open"
          aria-label="Open Navigation Menu"
          aria-expanded={isMenuOpen}
          className="group font-sans text-xs tracking-[0.2em] font-medium text-white hover:text-white transition-all uppercase flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40 cursor-pointer py-1 px-2"
        >
          <span>MENU</span>
          <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 text-white/60 group-hover:text-white">
            →
          </span>
        </button>
      </motion.div>

      {/* Fullscreen Spatial Menu Overlay for mobile drawer */}
      <MenuOverlay isOpen={isMenuOpen} onClose={handleCloseMenu} />
    </>
  );
};

export default FloatingNavigation;

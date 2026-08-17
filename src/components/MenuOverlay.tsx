import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { portfolioWork } from '../content/work';
import { fourRStages } from '../content/fourR';
import { siteConfig } from '../content/site';

interface MenuOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const routeOrder = ['/', '/work', '/method', '/about', '/contact'];

const menuItems = [
  { id: 'work', path: '/work', label: '01 WORK', subtitle: 'Selected Editorial Archive' },
  { id: 'method', path: '/method', label: '02 METHOD', subtitle: '4R Communication System' },
  { id: 'about', path: '/about', label: '03 ABOUT', subtitle: 'Background & Worldview' },
  { id: 'contact', path: '/contact', label: '04 CONTACT', subtitle: 'Start Something Worth Saying' },
];

const waitForImage = (src: string): Promise<'ready' | 'fallback'> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = src;
    if (img.complete && img.naturalWidth > 0) {
      resolve('ready');
    } else {
      img.onload = () => resolve('ready');
      img.onerror = () => resolve('fallback');
    }
  });
};

export const MenuOverlay: React.FC<MenuOverlayProps> = ({ isOpen, onClose }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [direction, setDirection] = useState<'forward' | 'reverse'>('forward');
  const navigatingRef = useRef<boolean>(false);
  const navigate = useNavigate();
  const location = useLocation();

  const currentRouteIndex = routeOrder.indexOf(location.pathname);

  // Synchronous Navigation Handler with Scene Readiness & Bidirectional Motion
  const handleNavigate = async (targetPath: string) => {
    if (navigatingRef.current || isExiting) return;
    navigatingRef.current = true;

    const targetIndex = routeOrder.indexOf(targetPath);
    const navDirection: 'forward' | 'reverse' =
      targetIndex >= (currentRouteIndex >= 0 ? currentRouteIndex : 0) ? 'forward' : 'reverse';

    setDirection(navDirection);

    // 1. Synchronously mount target route stationary underneath
    navigate(targetPath, { state: { fromMenu: true, direction: navDirection } });

    // 2. Gate critical above-the-fold media readiness before surface moves
    if (targetPath === '/about') {
      await waitForImage(siteConfig.portraitUrl);
    } else if (targetPath === '/work') {
      await waitForImage(portfolioWork[0]?.posterUrl || '/v-poster.jpg');
    }

    // 3. Begin surface motion only after critical scene is prepared
    setIsExiting(true);
  };

  // Synchronized Keyboard Navigation & Focus Management
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (navigatingRef.current || isExiting) return;

      if (e.key === 'Escape') {
        onClose();
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % menuItems.length);
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + menuItems.length) % menuItems.length);
        return;
      }

      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const targetPath = menuItems[activeIndex].path;
        handleNavigate(targetPath);
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeIndex, isExiting, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-charcoal pointer-events-auto">
      {/* Opaque Physical Surface Layer (100% Charcoal, Zero Opacity Fading) */}
      <motion.div
        initial={direction === 'forward' ? { y: 0 } : { y: '-100vh' }}
        animate={
          isExiting
            ? direction === 'forward'
              ? { y: '-100vh' }
              : { y: 0 }
            : { y: 0 }
        }
        transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
        onAnimationComplete={() => {
          if (isExiting) {
            onClose();
            setIsExiting(false);
            navigatingRef.current = false;
          }
        }}
        className="h-full w-full flex flex-col justify-between p-8 md:p-16 bg-charcoal text-off-white"
      >
        {/* Simplified Header: Clean & Uncluttered */}
        <div className="flex items-center justify-between border-b border-line-dark pb-6 font-sans text-xs tracking-widest">
          <span className="font-display font-bold text-off-white text-sm">PARMBEER SINGH</span>
          <button
            onClick={() => {
              if (!isExiting && !navigatingRef.current) {
                onClose();
              }
            }}
            aria-label="Close Menu"
            className="rounded-full border border-line-dark px-5 py-2 font-sans text-xs uppercase tracking-widest text-off-white hover:border-off-white/40 hover:bg-charcoal-soft transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-off-white cursor-pointer"
          >
            CLOSE ✕
          </button>
        </div>

        {/* Main Canvas: Left Primary Navigation + Right Frameless Contextual Visual Field */}
        <div className="my-auto grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
          {/* Left Column: Primary Navigation Labels with Hierarchy */}
          <div className="md:col-span-6 space-y-6">
            {menuItems.map((item, idx) => {
              const isActive = activeIndex === idx;
              return (
                <motion.div
                  key={item.id}
                  animate={{
                    x: isActive ? 12 : 0,
                    opacity: isActive ? 1 : 0.4,
                  }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  onMouseEnter={() => {
                    if (!isExiting) setActiveIndex(idx);
                  }}
                >
                  <Link
                    to={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate(item.path);
                    }}
                    onFocus={() => {
                      if (!isExiting) setActiveIndex(idx);
                    }}
                    data-cursor="open"
                    className="block font-display text-4xl md:text-6xl font-bold tracking-tight text-off-white transition-colors duration-300 hover:text-off-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-off-white rounded"
                  >
                    {item.label}
                  </Link>
                  <span className={`block font-serif italic text-sm mt-1 transition-opacity duration-300 ${
                    isActive ? 'text-off-white/70 opacity-100' : 'text-off-white/40 opacity-0'
                  }`}>
                    {item.subtitle}
                  </span>
                </motion.div>
              );
            })}
          </div>

          {/* Right Column: Frameless Contextual Visual Field (Desktop Only) */}
          <div className="hidden md:block md:col-span-6 relative h-[440px] w-full overflow-hidden">
            <AnimatePresence mode="wait">
              {/* 01 WORK PREVIEW: Frameless Layered Poster Fragments */}
              {activeIndex === 0 && (
                <motion.div
                  key="preview-work"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="relative h-full w-full"
                >
                  {/* Dominant Center-Left Poster Crop */}
                  <div className="absolute top-6 left-0 w-8/12 aspect-video overflow-hidden rounded">
                    <img
                      src={portfolioWork[0]?.posterUrl || '/v-poster.jpg'}
                      alt="Work Dominant Fragment"
                      className="h-full w-full object-cover grayscale contrast-125"
                    />
                  </div>
                  {/* Secondary Offset Top-Right Crop */}
                  <div className="absolute top-0 right-0 w-6/12 aspect-video overflow-hidden rounded opacity-80">
                    <img
                      src={portfolioWork[1]?.posterUrl || '/v2-poster.jpg'}
                      alt="Work Fragment 2"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  {/* Secondary Offset Bottom-Right Crop */}
                  <div className="absolute bottom-6 right-6 w-5/12 aspect-video overflow-hidden rounded opacity-75">
                    <img
                      src={portfolioWork[2]?.posterUrl || '/v3-poster.jpg'}
                      alt="Work Fragment 3"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </motion.div>
              )}

              {/* 02 METHOD PREVIEW: 4R Visual Artifact Fragment */}
              {activeIndex === 1 && (
                <motion.div
                  key="preview-method"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="relative h-full w-full flex flex-col justify-between p-8 border-l border-line-dark"
                >
                  <div className="font-mono text-xs text-off-white/40 uppercase tracking-widest">
                    SYSTEM ARTIFACT // 4R
                  </div>

                  <div className="space-y-4">
                    <div className="font-display text-4xl md:text-5xl font-bold tracking-tight text-off-white leading-tight">
                      REVEAL → REFINE → REPRESENT → REPEAT
                    </div>
                    <p className="font-serif italic text-xl text-off-white/80 max-w-md">
                      "{fourRStages[0].keyThought}"
                    </p>
                  </div>

                  <div className="font-sans text-xs text-off-white/50 border-t border-line-dark pt-3">
                    Stage 01: {fourRStages[0].title}
                  </div>
                </motion.div>
              )}

              {/* 03 ABOUT PREVIEW: Fixed Personal Portrait Photograph (/me.jpg) */}
              {activeIndex === 2 && (
                <motion.div
                  key="preview-about"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="relative h-full w-full overflow-hidden rounded border-l border-line-dark"
                >
                  <img
                    src={siteConfig.portraitUrl}
                    alt="Parmbeer Singh Portrait"
                    className="h-full w-full object-cover grayscale contrast-125"
                  />
                  <div className="absolute bottom-4 left-4 font-mono text-[10px] uppercase tracking-widest text-off-white/70 bg-charcoal/80 px-2.5 py-1 backdrop-blur-sm rounded">
                    PARMBEER SINGH · FOUNDER & STRATEGIST
                  </div>
                </motion.div>
              )}

              {/* 04 CONTACT PREVIEW: Off-White Resolution Environment */}
              {activeIndex === 3 && (
                <motion.div
                  key="preview-contact"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="relative h-full w-full rounded bg-off-white text-charcoal p-10 flex flex-col justify-between shadow-2xl"
                >
                  <div className="font-mono text-xs text-charcoal/50 uppercase tracking-widest border-b border-charcoal/20 pb-3">
                    ENVIRONMENTAL RESOLUTION
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-3xl font-bold tracking-tight text-charcoal">
                      Have something worth saying?
                    </h3>
                    <p className="font-serif italic text-xl text-charcoal/80">
                      Let's think about it.
                    </p>
                  </div>

                  <div className="font-sans text-xs text-charcoal/60 border-t border-charcoal/20 pt-3">
                    {siteConfig.contactEmail}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Clean Spacer Footer */}
        <div className="border-t border-line-dark pt-4 font-sans text-xs text-off-white/40 flex justify-between items-center">
          <span>PARMBEER SINGH</span>
          <span>2026</span>
        </div>
      </motion.div>
    </div>
  );
};

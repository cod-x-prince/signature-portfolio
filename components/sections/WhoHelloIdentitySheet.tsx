"use client";

import React, { useState, useRef, useEffect, useCallback, useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import { siteConfig } from '@/content/site';

interface WhoHelloIdentitySheetProps {
  className?: string;
  autoIntro?: boolean;
  initialOpen?: boolean;
  isHandoffComplete?: boolean;
}

type SheetState = 'idle' | 'hover_open' | 'locked_open';

const PRIMARY_ACCENT = '#8C8D45'; // Custom muted faded-chartreuse / mineral-olive signature pigment
const EASE_EDITORIAL = [0.76, 0, 0.24, 1] as const;

// Verified social & contact pathways from project configuration
interface SocialLink {
  label: string;
  href: string;
  icon: (props: { className?: string }) => React.ReactNode;
}

const SOCIAL_LINKS: SocialLink[] = [
  {
    label: 'Instagram',
    href: 'https://instagram.com/parmbeeredits',
    icon: ({ className = '' }) => (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    ),
  },
  {
    label: 'Discovery Call',
    href: siteConfig.bookingUrl,
    icon: ({ className = '' }) => (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
  {
    label: 'Direct Email',
    href: `mailto:${siteConfig.contactEmail}`,
    icon: ({ className = '' }) => (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
      </svg>
    ),
  },
  {
    label: 'WhatsApp',
    href: siteConfig.whatsappUrl,
    icon: ({ className = '' }) => (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    ),
  },
];

// Magnetic Link Item Component with spring falloff
const MagneticSocialLink: React.FC<{
  link: SocialLink;
  index: number;
  isContentVisible: boolean;
  shouldReduceMotion: boolean | null;
  initialOpen?: boolean;
}> = ({ link, index, isContentVisible, shouldReduceMotion, initialOpen }) => {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const Icon = link.icon;

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (shouldReduceMotion || !linkRef.current) return;
    const rect = linkRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = (e.clientX - centerX) * 0.32;
    const deltaY = (e.clientY - centerY) * 0.32;
    setOffset({ x: Math.max(-6, Math.min(6, deltaX)), y: Math.max(-4, Math.min(4, deltaY)) });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  return (
    <motion.a
      ref={linkRef}
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={shouldReduceMotion || initialOpen ? { opacity: 1, x: 0 } : { opacity: 0, x: -3 }}
      animate={isContentVisible ? { opacity: 1, x: 0 } : { opacity: 0, x: -3 }}
      transition={{
        duration: 0.3,
        delay: shouldReduceMotion ? 0 : 0.38 + index * 0.065,
        ease: EASE_EDITORIAL,
      }}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition: offset.x === 0 ? 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
      }}
      className="group font-sans text-xs tracking-[0.14em] text-[#F1EFE8] hover:text-[#F1EFE8] uppercase font-medium transition-colors duration-250 flex items-center justify-between py-1 px-1.5 -mx-1.5 rounded hover:bg-[#F1EFE8]/15 focus:outline-none focus-visible:underline"
    >
      <div className="flex items-center gap-2.5">
        <Icon className="w-3.5 h-3.5 flex-shrink-0 text-[#F1EFE8]/90 group-hover:text-[#F1EFE8] group-hover:translate-x-1 transition-transform duration-250" />
        <span className="relative">
          {link.label}
          <span className="absolute bottom-0 left-0 w-full h-[1px] bg-[#F1EFE8] scale-x-0 group-hover:scale-x-100 transition-transform duration-250 origin-left" />
        </span>
      </div>
      <span className="text-[11px] text-[#F1EFE8]/80 group-hover:text-[#F1EFE8] group-hover:translate-x-1 group-hover:-translate-y-0.5 transition-transform duration-250">
        ↗
      </span>
    </motion.a>
  );
};

export const WhoHelloIdentitySheet: React.FC<WhoHelloIdentitySheetProps> = ({
  className = '',
  autoIntro = false,
  initialOpen = true,
  isHandoffComplete = true,
}) => {
  const [state, setState] = useState<SheetState>(() => (initialOpen ? 'locked_open' : 'idle'));
  const [morphProgress, setMorphProgress] = useState(() => (initialOpen ? 1 : 0));
  const [containerWidth, setContainerWidth] = useState(1200);

  // Magnetic proximity state for the HELLO circle
  const [circleMagneticOffset, setCircleMagneticOffset] = useState({ x: 0, y: 0 });
  const [portraitOffset, setPortraitOffset] = useState({ x: 0, y: 0 });

  // Auto-demonstration introduction sequence state & timer handles
  const hasRunAutoIntroRef = useRef(Boolean(initialOpen));
  const isAutoIntroActiveRef = useRef(false);
  const autoOpenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const maskId = useId().replace(/:/g, '');
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const targetProgressRef = useRef(initialOpen ? 1 : 0);
  const currentProgressRef = useRef(initialOpen ? 1 : 0);

  const isOpen = state !== 'idle';
  const isLocked = state === 'locked_open';

  // Clear all pending automatic intro timers and permanently release ownership to user
  const cancelAutoIntro = useCallback(() => {
    if (autoOpenTimerRef.current !== null) {
      clearTimeout(autoOpenTimerRef.current);
      autoOpenTimerRef.current = null;
    }
    if (autoCloseTimerRef.current !== null) {
      clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }
    isAutoIntroActiveRef.current = false;
  }, []);

  // Cleanup auto-intro timers on unmount
  useEffect(() => {
    return () => {
      cancelAutoIntro();
    };
  }, [cancelAutoIntro]);

  // Open animation completion callback triggered by the RAF loop once fully expanded at p = 1
  const handleOpenAnimationComplete = useCallback(() => {
    if (isAutoIntroActiveRef.current) {
      if (autoCloseTimerRef.current !== null) {
        clearTimeout(autoCloseTimerRef.current);
      }
      // Hold for 2.5s while fully expanded, then transition back to idle
      autoCloseTimerRef.current = setTimeout(() => {
        autoCloseTimerRef.current = null;
        if (isAutoIntroActiveRef.current) {
          isAutoIntroActiveRef.current = false;
          setState('idle');
        }
      }, 2500);
    }
  }, []);

  const onOpenCompleteRef = useRef(handleOpenAnimationComplete);
  useEffect(() => {
    onOpenCompleteRef.current = handleOpenAnimationComplete;
  }, [handleOpenAnimationComplete]);

  // ─── AUTOMATIC INTRODUCTION SEQUENCE (Triggered on first hero reveal) ────
  useEffect(() => {
    if (!autoIntro || hasRunAutoIntroRef.current || shouldReduceMotion) return;
    if (state !== 'idle') return;

    hasRunAutoIntroRef.current = true;
    isAutoIntroActiveRef.current = true;

    // Small ~400ms settling pause after hero reveal before expanding
    autoOpenTimerRef.current = setTimeout(() => {
      autoOpenTimerRef.current = null;
      if (isAutoIntroActiveRef.current) {
        setState('locked_open');
      }
    }, 400);

    return () => {
      if (autoOpenTimerRef.current !== null) {
        clearTimeout(autoOpenTimerRef.current);
        autoOpenTimerRef.current = null;
        hasRunAutoIntroRef.current = false;
        isAutoIntroActiveRef.current = false;
      }
    };
  }, [autoIntro, state, shouldReduceMotion]);

  // Measure container dimensions accurately without horizontal scrollbar overflow
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerWidth(rect.width || window.innerWidth);
      } else {
        setContainerWidth(window.innerWidth);
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions, { passive: true });
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // ─── HIGH-PHYSICS SQUASH & STRETCH TRANSITION LOOP ───────────────────────
  useEffect(() => {
    targetProgressRef.current = isOpen ? 1 : 0;

    if (shouldReduceMotion) {
      currentProgressRef.current = targetProgressRef.current;
      setMorphProgress(targetProgressRef.current);
      if (targetProgressRef.current === 1) {
        onOpenCompleteRef.current?.();
      }
      return;
    }

    const startTime = performance.now();
    const startProgress = currentProgressRef.current;
    let lastTime = startTime;
    const duration = isOpen ? 1050 : 820; // ms for physical material travel (cinematic luxury unfold: 1050ms / elegant deliberate close: 820ms)

    const animateLoop = (now: number) => {
      const delta = (now - lastTime) / duration;
      lastTime = now;

      const target = targetProgressRef.current;
      const current = currentProgressRef.current;

      if (Math.abs(target - current) < 0.002) {
        currentProgressRef.current = target;
        setMorphProgress(target);
        rafRef.current = null;
        if (target === 1) {
          onOpenCompleteRef.current?.();
        }
        return;
      }

      if (isOpen) {
        // Non-linear acceleration with elastic mass response (open: 0.064 locked)
        const speed = 0.064;
        const diff = target - current;
        currentProgressRef.current = current + diff * Math.min(1, speed * (delta * 60 + 1));
      } else {
        // Deliberate weighted close: slow initial release -> steady controlled retraction -> clean final convergence
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const eased = (1 - Math.cos(Math.PI * t)) / 2; // Smooth sine ease-in-out prevents abrupt front-loaded collapse
        currentProgressRef.current = Math.max(0, startProgress * (1 - eased));
      }

      setMorphProgress(currentProgressRef.current);

      rafRef.current = requestAnimationFrame(animateLoop);
    };

    if (rafRef.current === null) {
      lastTime = performance.now();
      rafRef.current = requestAnimationFrame(animateLoop);
    }

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isOpen, shouldReduceMotion]);

  // Synchronize with EditorialLineNavigation (subtly activates 01 — WHO)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('who-sheet-state-change', { detail: { isOpen } })
      );
    }
  }, [isOpen]);

  // ─── MAGNETIC PROXIMITY FIELD LISTENER ──────────────────────────────────
  const handleContainerMouseMove = (e: React.MouseEvent) => {
    if (shouldReduceMotion) return;

    // 1. If closed: Magnetic pull on the HELLO circle
    if (!isOpen) {
      const isMobile = containerWidth < 768;
      const isTablet = containerWidth >= 768 && containerWidth < 1024;
      const circleDiameter = isMobile ? 54 : isTablet ? 64 : 74;
      const circleRadius = circleDiameter / 2;
      const rightMargin = isMobile ? 24 : isTablet ? 40 : 56;
      const circleCenterX = Math.max(circleRadius + 16, containerWidth - rightMargin - circleRadius);
      const circleCenterY = circleRadius + 24;

      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const dist = Math.hypot(mouseX - circleCenterX, mouseY - circleCenterY);
      const proximityRadius = 200; // 200px magnetic radius

      if (dist < proximityRadius && dist > 0) {
        const falloff = Math.pow(1 - dist / proximityRadius, 1.5);
        const pullStrength = 14; // up to 14px magnetic displacement
        const pullX = ((mouseX - circleCenterX) / dist) * pullStrength * falloff;
        const pullY = ((mouseY - circleCenterY) / dist) * pullStrength * falloff;
        setCircleMagneticOffset({ x: pullX, y: pullY });
      } else {
        setCircleMagneticOffset({ x: 0, y: 0 });
      }
    }

    // 2. If open: Subtle parallax on the portrait
    if (isOpen) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const relativeX = (e.clientX - rect.left) / rect.width - 0.5;
      const relativeY = (e.clientY - rect.top) / rect.height - 0.5;
      setPortraitOffset({
        x: Math.max(-5, Math.min(5, relativeX * 10)),
        y: Math.max(-4, Math.min(4, relativeY * 8)),
      });
    }
  };

  const handleContainerMouseLeave = () => {
    setCircleMagneticOffset({ x: 0, y: 0 });
    setPortraitOffset({ x: 0, y: 0 });
    if (state === 'hover_open') {
      setState('idle');
    }
  };

  // Keyboard navigation (Enter/Space opens, Escape closes)
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      cancelAutoIntro();
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        setState('idle');
      } else if ((e.key === 'Enter' || e.key === ' ') && !isOpen) {
        e.preventDefault();
        setState('locked_open');
      }
    },
    [isOpen, cancelAutoIntro]
  );

  // Pointer event handlers
  const handlePointerEnter = () => {
    if (state === 'idle') {
      cancelAutoIntro();
      setState('hover_open');
    }
  };

  // Dedicated circle click handler: opens the sheet into locked_open state
  const handleCircleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    cancelAutoIntro();
    setState('locked_open');
  };

  // Clicking within the container while in hover_open locks it open; never closes it
  const handleContainerClick = (e: React.MouseEvent) => {
    if (state === 'hover_open') {
      setState('locked_open');
    }
  };

  // Dedicated close click handler: smoothly morphs back to resting circle
  const handleCloseClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    cancelAutoIntro();
    setState('idle');
  };

  // ─── GEOMETRIC PHYSICAL REVEAL MASK WITH ENHANCED SQUASH & STRETCH ──────
  const isMobile = containerWidth < 768;
  const isTablet = containerWidth >= 768 && containerWidth < 1024;

  const circleDiameter = isMobile ? 54 : isTablet ? 64 : 74;
  const circleRadius = circleDiameter / 2;

  // Generous editorial sheet height to comfortably accommodate large portrait
  const sheetHeight = isMobile ? 560 : isTablet ? 390 : 360;

  // Initial circle anchor in upper-right zone
  const rightMargin = isMobile ? 24 : isTablet ? 40 : 56;
  const circleCenterX = Math.max(circleRadius + 16, containerWidth - rightMargin - circleRadius);
  const circleCenterY = circleRadius + 24;

  const p = morphProgress;

  // 1. Anticipation / Initial Tension (p in 0 -> 0.24, OPEN ONLY) — meaningful temporal breath
  const isAnticipating = isOpen && p > 0.005 && p < 0.24;
  const squashRatio = isAnticipating ? Math.sin((p / 0.24) * Math.PI) : 0;
  const rx = circleRadius * (1 + squashRatio * 0.14); // +14% horizontal stretch (controlled anticipation)
  const ry = circleRadius * (1 - squashRatio * 0.08); // -8% vertical squash (restrained mass tension)

  // 2. Arrival & Settle Overshoot (p in 0.88 -> 0.98, opening only)
  const isSettling = isOpen && p >= 0.88 && p < 0.98;
  const settleOvershoot = isSettling ? Math.sin(((p - 0.88) / 0.10) * Math.PI) * 0.018 : 0; // 1.8% restrained overshoot

  // Compute reveal path with velocity-aware longitudinal stretch and zero top gap:
  let pathD = '';
  if (p <= 0.005) {
    // Pure circle
    pathD = `M ${circleCenterX - circleRadius},${circleCenterY} ` +
      `a ${circleRadius},${circleRadius} 0 1,0 ${circleRadius * 2},0 ` +
      `a ${circleRadius},${circleRadius} 0 1,0 -${circleRadius * 2},0 Z`;
  } else if (p >= 0.98) {
    // Exact edge-to-edge rectangle from y = 0 to y = sheetHeight (Zero top gap!)
    pathD = `M 0,0 L ${containerWidth},0 L ${containerWidth},${sheetHeight} L 0,${sheetHeight} Z`;
  } else if (isOpen) {
    // ─── LOCKED OPEN GEOMETRY (DO NOT MODIFY) ──────────────────────────────────
    if (isAnticipating) {
      // Visible anticipation ellipse
      pathD = `M ${circleCenterX - rx},${circleCenterY} ` +
        `a ${rx},${ry} 0 1,0 ${rx * 2},0 ` +
        `a ${rx},${ry} 0 1,0 -${rx * 2},0 Z`;
    } else {
      // Non-linear travel easing (exponent 1.8 prevents front-loading; slow launch -> confident flight)
      const travelProgress = Math.min(1, p / 0.88);
      const travelEased = Math.pow(travelProgress, 1.8);
      const xLeft = (circleCenterX - circleRadius) * (1 - travelEased);
      const xRight = circleCenterX + circleRadius + (containerWidth - (circleCenterX + circleRadius)) * Math.min(1, Math.pow(travelProgress, 1.4));

      // Top edge transitions to 0 (FLUSH TOP)
      const yTop = (circleCenterY - circleRadius) * (1 - Math.min(1, Math.pow(travelProgress, 1.4)));

      // Bottom edge with vertical elastic mass
      const yBottom = (circleCenterY + circleRadius) + (sheetHeight - (circleCenterY + circleRadius)) * p * (1 + settleOvershoot);

      // Controlled wave bulge on leading left front (30px peak for composed editorial weight)
      const waveLead = (1 - p) * 30 * Math.sin(p * Math.PI);
      const waveApexX = Math.max(0, xLeft - waveLead);
      const midY = (yTop + yBottom) / 2;

      pathD = `M ${xRight},${yTop} ` +
        `L ${xLeft},${yTop} ` +
        `Q ${waveApexX},${midY} ${xLeft},${yBottom} ` +
        `L ${xRight},${yBottom} Z`;
    }
  } else {
    // ─── CLOSE GEOMETRY: DELIBERATE ROUNDED RETRACTION ───────────────────────
    // Smooth retraction with progressive corner rounding into a genuine circle (no reverse squash, no wave rebound)
    const travelProgress = Math.min(1, p / 0.88);
    const travelEased = Math.pow(travelProgress, 1.8);
    const xLeft = (circleCenterX - circleRadius) * (1 - travelEased);
    const xRight = circleCenterX + circleRadius + (containerWidth - (circleCenterX + circleRadius)) * Math.min(1, Math.pow(travelProgress, 1.4));
    const yTop = (circleCenterY - circleRadius) * (1 - Math.min(1, Math.pow(travelProgress, 1.4)));
    const yBottom = (circleCenterY + circleRadius) + (sheetHeight - (circleCenterY + circleRadius)) * p;

    const boxW = Math.max(circleDiameter, xRight - xLeft);
    const boxH = Math.max(circleDiameter, yBottom - yTop);

    // Rounding progression: starts strongly at p ~ 0.35, fully circular by p <= 0.08
    const roundFactor = Math.min(1, Math.max(0, (0.35 - p) / 0.27));
    const maxR = Math.min(boxW / 2, boxH / 2, circleRadius);
    const cornerR = maxR * Math.pow(roundFactor, 1.2);

    if (p <= 0.08 || Math.abs(cornerR - circleRadius) < 0.5) {
      // Mathematically exact circular resting state
      pathD = `M ${circleCenterX - circleRadius},${circleCenterY} ` +
        `a ${circleRadius},${circleRadius} 0 1,0 ${circleDiameter},0 ` +
        `a ${circleRadius},${circleRadius} 0 1,0 -${circleDiameter},0 Z`;
    } else if (cornerR <= 0.5) {
      // Flush architectural rectangle
      pathD = `M ${xRight},${yTop} L ${xLeft},${yTop} L ${xLeft},${yBottom} L ${xRight},${yBottom} Z`;
    } else {
      // Progressively rounded rectangle with smooth continuous corner arcs
      const r = cornerR;
      pathD = `M ${xLeft + r},${yTop} ` +
        `L ${xRight - r},${yTop} ` +
        `a ${r},${r} 0 0,1 ${r},${r} ` +
        `L ${xRight},${yBottom - r} ` +
        `a ${r},${r} 0 0,1 -${r},${r} ` +
        `L ${xLeft + r},${yBottom} ` +
        `a ${r},${r} 0 0,1 -${r},-${r} ` +
        `L ${xLeft},${yTop + r} ` +
        `a ${r},${r} 0 0,1 ${r},-${r} Z`;
    }
  }

  // Content reveal calculation (FORM FIRST -> CONTENT SECOND: gate at p = 0.78 on open; clean 240ms exit on close)
  const isContentVisible = morphProgress >= 0.78;
  const contentOpacity = shouldReduceMotion
    ? (isOpen ? 1 : 0)
    : !isOpen
      ? 0
      : initialOpen && morphProgress >= 0.98
        ? 1
        : Math.max(0, Math.min(1, Math.pow(Math.max(0, (p - 0.76) / 0.21), 1.25)));

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Identity Information for Parmbeer Singh"
      aria-expanded={isOpen}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerEnter={handlePointerEnter}
      onMouseMove={handleContainerMouseMove}
      onMouseLeave={handleContainerMouseLeave}
      onClick={handleContainerClick}
      onFocusCapture={cancelAutoIntro}
      className={`absolute top-0 left-0 right-0 w-full select-none z-[12] ${className}`}
      style={{
        height: isOpen ? `${sheetHeight + 10}px` : `${circleDiameter + 36}px`,
        pointerEvents: isOpen ? 'auto' : 'none',
      }}
    >
      {/* ── SVG CLIP-PATH DEFINITION ── */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <clipPath id={maskId} clipPathUnits="userSpaceOnUse">
            <path d={pathD} />
          </clipPath>
        </defs>
      </svg>

      {/* ── FULL-WIDTH WARM GRAPHITE EDITORIAL SHEET LAYER (PASSES BEHIND CAMERA DEPTH, ZERO TOP GAP) ── */}
      <div
        className="absolute inset-0 w-full overflow-hidden will-change-transform bg-[#242321]"
        style={{
          height: `${sheetHeight}px`,
          clipPath: `url(#${maskId})`,
          WebkitClipPath: `url(#${maskId})`,
        }}
      >
        {/* Subtle architectural base hairline */}
        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-[#F1EFE8]/10 pointer-events-none" />

        {/* ── HEADER CLOSE BUTTON (GEOMETRICALLY SYNCHRONIZED WITH HELLO CIRCLE ANCHOR) ── */}
        <div
          className="absolute z-30 flex items-center justify-center pointer-events-auto"
          style={{
            left: `${circleCenterX - circleRadius}px`,
            top: `${circleCenterY - circleRadius}px`,
            width: `${circleDiameter}px`,
            height: `${circleDiameter}px`,
            opacity: contentOpacity,
            pointerEvents: isOpen && contentOpacity > 0.5 ? 'auto' : 'none',
            transition: `opacity ${isOpen ? 140 : 240}ms ease-out`,
          }}
        >
          <button
            type="button"
            data-action="close"
            onClick={handleCloseClick}
            aria-label="Close identity sheet"
            className="font-sans text-xs tracking-[0.2em] text-[#F1EFE8] hover:text-white uppercase font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 py-1 px-2.5 rounded hover:bg-[#F1EFE8]/15 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#F1EFE8]/30 cursor-pointer"
          >
            <span>CLOSE</span>
            <span className="text-sm leading-none">×</span>
          </button>
        </div>

        {/* ── CLEAN EDITORIAL CONTENT (PADDED RESPONSIVELY) ── */}
        <div
          className="relative z-10 w-full h-full px-6 sm:px-10 md:px-12 lg:px-16 pt-8 sm:pt-10 pb-3 sm:pb-4 flex flex-col justify-center cursor-default text-[#F1EFE8]"
          style={{
            opacity: contentOpacity,
            pointerEvents: isOpen && contentOpacity > 0.5 ? 'auto' : 'none',
            transition: `opacity ${isOpen ? 140 : 240}ms ease-out`,
          }}
        >

          {/* Main 3-Zone Editorial Spread: Left (About) | Center (Living Light Sculpture + Portrait) | Right (Channels) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-6 items-center flex-1 relative">
            {/* 1. LEFT ZONE: IDENTITY & AUTHENTIC STORY (QUIET EDITORIAL FRAMING) */}
            <div className="md:col-span-3 lg:col-span-3 flex flex-col justify-center text-left pr-0 md:pr-1 z-10">
              {/* Primary Name */}
              <motion.h3
                initial={shouldReduceMotion || initialOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 3 }}
                animate={isContentVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 3 }}
                transition={{ duration: 0.35, delay: 0.18, ease: EASE_EDITORIAL }}
                className="font-display text-xl sm:text-2xl lg:text-[28px] font-semibold tracking-tight text-[#F1EFE8] leading-none mb-2"
              >
                {siteConfig.name}
              </motion.h3>

              {/* Authentic Short Personal Story */}
              <motion.p
                initial={shouldReduceMotion || initialOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 3 }}
                animate={isContentVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 3 }}
                transition={{ duration: 0.38, delay: 0.28, ease: EASE_EDITORIAL }}
                className="font-serif italic text-[11.5px] sm:text-xs lg:text-[13px] text-[#F1EFE8] leading-relaxed max-w-xs font-normal"
              >
                &ldquo;I’ve always been drawn to the moment an ordinary piece of footage starts to feel like a story. For me, editing is less about cutting clips together and more about deciding what deserves attention, what needs to breathe, and what can be left unsaid. A good edit should feel inevitable, as if the story was already there waiting to be found.&rdquo;
              </motion.p>
            </div>

            {/* 2. CENTER ZONE: DOMINANT STAGE FOR LIGHT SCULPTURE & LIVING PORTRAIT */}
            <div className="md:col-span-6 lg:col-span-6 relative h-full flex items-center justify-center overflow-visible z-10">
              {/* Crisp Grayscale Living Portrait Centered inside Luminous Sculpture */}
              <motion.div
                initial={shouldReduceMotion || initialOpen ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.98 }}
                animate={isContentVisible ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.38, delay: 0.12, ease: EASE_EDITORIAL }}
                style={{
                  transform: `translate3d(${portraitOffset.x}px, ${portraitOffset.y}px, 0)`,
                  transition: portraitOffset.x === 0 ? 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
                }}
                className="relative z-10 mt-1 sm:mt-2 w-44 h-58 sm:w-48 sm:h-64 md:w-56 md:h-74 lg:w-60 lg:h-78 rounded-[3px] overflow-hidden flex-shrink-0"
              >
                <Image
                  src={siteConfig.portraitUrl || '/assets/delivery/p1.webp'}
                  alt="Parmbeer Singh Portrait"
                  fill
                  sizes="(max-width: 768px) 200px, (max-width: 1024px) 250px, 300px"
                  className="object-cover object-center grayscale contrast-105"
                  priority
                />
                <div className="absolute inset-0 ring-1 ring-inset ring-[#F1EFE8]/15 rounded-[3px] pointer-events-none" />
              </motion.div>
            </div>

            {/* 3. RIGHT ZONE: CHANNELS & CONTACT PATHWAYS (QUIET EDITORIAL FRAMING) */}
            <div className="md:col-span-3 lg:col-span-3 flex flex-col justify-center h-full border-t md:border-t-0 md:border-l border-[#F1EFE8]/15 pt-2 md:pt-0 md:pl-5 space-y-1.5 text-left z-10">
              <span className="block font-mono text-[10px] tracking-[0.25em] text-[#F1EFE8]/80 uppercase mb-1 font-semibold">
                CHANNELS
              </span>

              <div className="flex flex-col space-y-1">
                {SOCIAL_LINKS.map((link, idx) => (
                  <MagneticSocialLink
                    key={link.label}
                    link={link}
                    index={idx}
                    isContentVisible={isContentVisible}
                    shouldReduceMotion={shouldReduceMotion}
                    initialOpen={initialOpen}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── STATE A: INITIAL "HELLO" CIRCLE WITH MAGNETIC ATTRACTION ── */}
      {p < 0.22 && (
        <div
          onClick={handleCircleClick}
          className="absolute flex items-center justify-center pointer-events-auto cursor-pointer rounded-full transition-opacity duration-150 bg-[#242321] shadow-md border border-[#F1EFE8]/15"
          style={{
            left: `${circleCenterX - circleRadius}px`,
            top: `${circleCenterY - circleRadius}px`,
            width: `${circleDiameter}px`,
            height: `${circleDiameter}px`,
            opacity: Math.max(0, 1 - p / 0.18),
            transform: `translate3d(${circleMagneticOffset.x}px, ${circleMagneticOffset.y}px, 0)`,
            transition: circleMagneticOffset.x === 0 ? 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
          }}
        >
          <span className="font-sans text-[11px] sm:text-xs font-bold tracking-[0.22em] uppercase text-[#F1EFE8] leading-none pl-[0.22em]">
            HELLO
          </span>
        </div>
      )}
    </div>
  );
};

export default WhoHelloIdentitySheet;

"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion, type MotionValue } from 'framer-motion';
import { featuredWork } from '@/content/work';
import { setScrollOwner } from '@/components/navigation/scrollOwnership';

export type IntroState =
  | 'signature'
  | 'ready-to-enter'
  | 'video-playing'
  | 'video-ended'
  | 'entering-site'
  | 'complete';

interface IntroExperienceProps {
  onComplete: () => void;
  onHandoffComplete?: () => void;
  handoffProgress?: MotionValue<number>;
}

export const IntroExperience: React.FC<IntroExperienceProps> = ({
  onComplete,
  onHandoffComplete,
  handoffProgress,
}) => {
  const [introState, setIntroState] = useState<IntroState>('signature');
  const [isSignatureComplete, setIsSignatureComplete] = useState(false);
  const [isMediaReady, setIsMediaReady] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const signatureCompleteRef = useRef<boolean>(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number | null>(null);
  const touchStartProgress = useRef<number>(0);
  const targetProgressRef = useRef<number>(0);
  const currentProgressRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);
  const originalOverflowRef = useRef<string>('');
  const hasEnteredRef = useRef<boolean>(false);
  const hasCompletedRef = useRef<boolean>(false);
  const shouldReduceMotion = useReducedMotion();

  // Unified, idempotent Showreel finalization (Zero auto-scroll, pure ownership release)
  const finalizeShowreel = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;

    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.removeAttribute('src');
      videoRef.current.load();
    }

    setIntroState('complete');
    if (typeof document !== 'undefined') {
      document.body.style.overflow = originalOverflowRef.current || 'unset';
    }
    setScrollOwner('SECTION_NAV');
    onHandoffComplete?.();
    onComplete();
  }, [onComplete, onHandoffComplete]);

  // 0. Double-safeguard client mount state for zero-flash initial render
  useEffect(() => {
    setIsMounted(true);
    setScrollOwner('SHOWREEL');

    return () => {
      setScrollOwner('SECTION_NAV');
      if (typeof document !== 'undefined') {
        document.body.style.overflow = originalOverflowRef.current || 'unset';
      }
    };
  }, []);

  // 1. Preserve original body overflow and lock native scrolling during intro
  useEffect(() => {
    if (typeof document === 'undefined') return;
    originalOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflowRef.current || 'unset';
    };
  }, []);

  // 2. Reduced Motion fast-track
  useEffect(() => {
    if (shouldReduceMotion) {
      finalizeShowreel();
    }
  }, [shouldReduceMotion, finalizeShowreel]);

  // 3. Transition to 'ready-to-enter' only after signature completes + 200ms settling pause + media readiness
  useEffect(() => {
    if (shouldReduceMotion || hasCompletedRef.current) return;

    if (isSignatureComplete && isMediaReady) {
      const timer = setTimeout(() => {
        setIntroState((prev) => (prev === 'signature' ? 'ready-to-enter' : prev));
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [shouldReduceMotion, isSignatureComplete, isMediaReady]);

  // 4. Handle Media Readiness event
  const handleMediaReady = () => {
    setIsMediaReady(true);
  };

  // 5. Hard maximum wait safety fallback (3.5s) to ensure user is never trapped
  useEffect(() => {
    if (shouldReduceMotion || hasCompletedRef.current) return;

    const maxWaitTimer = setTimeout(() => {
      setIntroState((prev) => {
        if (prev === 'signature') {
          return 'ready-to-enter';
        }
        return prev;
      });
    }, 3500);

    return () => clearTimeout(maxWaitTimer);
  }, [shouldReduceMotion]);

  // 6. Direct User Gesture Pointer/Keyboard Handler for TAP TO ENTER
  const handleTapToEnter = () => {
    if (hasEnteredRef.current || hasCompletedRef.current) return;
    if (introState !== 'ready-to-enter' || !videoRef.current) return;
    hasEnteredRef.current = true;
    const v = videoRef.current;

    // SYNCHRONOUS execution inside user gesture event handler
    v.muted = false;
    v.defaultMuted = false;
    v.volume = 1;

    setIntroState('video-playing');

    const playPromise = v.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Fallback to muted playback if browser policy blocks unmuted audio
        if (videoRef.current) {
          videoRef.current.muted = true;
          videoRef.current.play().catch(() => {});
        }
      });
    }
  };

  // 7. Handle Video Natural End & Frame Freeze
  const handleVideoEnded = useCallback(() => {
    if (hasCompletedRef.current) return;
    setIntroState('video-ended');
    if (videoRef.current) {
      videoRef.current.pause();
    }
  }, []);

  // Dedicated 60fps RAF loop: lerps currentProgress toward targetProgress with factor 0.16
  const startRaf = useCallback(() => {
    if (rafIdRef.current !== null) return;

    const tick = () => {
      const current = currentProgressRef.current;
      const target = targetProgressRef.current;
      const diff = target - current;

      // Weighted non-linear interpolation for physical, editorial glide
      const next = current + diff * 0.16;
      currentProgressRef.current = next;

      if (handoffProgress) {
        handoffProgress.set(next);
      }

      // Update cue opacity directly on DOM for zero React re-render overhead
      if (cueRef.current) {
        const cueOpacity = Math.max(0, 1 - next * 4.5);
        cueRef.current.style.opacity = `${cueOpacity}`;
        cueRef.current.style.pointerEvents = next > 0.05 ? 'none' : 'auto';
      }

      // Reached completion (Hero has covered the entire viewport)
      if (target >= 1.0 && (1 - next) < 0.002) {
        currentProgressRef.current = 1.0;
        if (handoffProgress) {
          handoffProgress.set(1.0);
        }
        rafIdRef.current = null;
        finalizeShowreel();
        return;
      }

      // Settled at intermediate point (sleeps when idle; 0 wasted CPU/GPU)
      if (Math.abs(diff) < 0.0005) {
        currentProgressRef.current = target;
        if (handoffProgress) {
          handoffProgress.set(target);
        }
        rafIdRef.current = null;
        return;
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
  }, [handoffProgress, finalizeShowreel]);

  // Handoff trigger (smoothly glides to completion when cue is clicked or Enter/Space pressed)
  const startHandoff = useCallback(() => {
    if (hasCompletedRef.current) return;
    targetProgressRef.current = 1.0;
    startRaf();
  }, [startRaf]);

  // Skip handler (pauses video at current millisecond, freezes frame, reveals SCROLL TO ENTER prompt)
  const handleSkip = useCallback((e?: React.MouseEvent<HTMLButtonElement> | React.KeyboardEvent<HTMLButtonElement>) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    handleVideoEnded();
  }, [handleVideoEnded]);

  // 8. Authoritative Scroll & Touch Gestures for Scroll-Linked Hero Overlay
  useEffect(() => {
    if (hasCompletedRef.current || introState === 'complete') return;

    // Wheel listener (non-passive to prevent native page scrubbing while SHOWREEL owns scroll)
    const handleWheel = (e: WheelEvent) => {
      // 1. Always prevent native page scroll and stop propagation while Intro owns the viewport
      e.preventDefault();
      e.stopPropagation();

      // 2. BEFORE SKIP / COMPLETION: Gate is strictly LOCKED.
      // Do NOT start handoff, do NOT pause video, do NOT advance progress.
      // The showreel retains 100% control of the viewport.
      if (introState !== 'video-ended') {
        return;
      }

      // 3. AFTER SKIP / COMPLETION: Scroll drives the Hero overlay
      const rawDeltaY = e.deltaY;
      if (Math.abs(rawDeltaY) < 0.8) return;

      // Bound transition distance to deliberate, consumable pace (~350-550px)
      const maxDistance = typeof window !== 'undefined'
        ? Math.max(350, Math.min(window.innerHeight * 0.65, 550))
        : 450;

      const deltaProgress = rawDeltaY / maxDistance;
      const newProgress = Math.max(0, Math.min(1, targetProgressRef.current + deltaProgress));
      targetProgressRef.current = newProgress;

      startRaf();
    };

    // Touch gesture listeners (supports natural 1:1 finger drag and release momentum)
    const handleTouchStart = (e: TouchEvent) => {
      if (introState !== 'video-ended') return;
      touchStartY.current = e.touches[0]?.clientY || null;
      touchStartProgress.current = targetProgressRef.current;
    };

    const handleTouchMove = (e: TouchEvent) => {
      // Before skip/completion: lock gestures to prevent accidental mobile scroll escape
      if (introState !== 'video-ended') {
        if (e.cancelable) e.preventDefault();
        return;
      }

      if (touchStartY.current === null) return;
      const currentY = e.touches[0]?.clientY || 0;
      const displacement = touchStartY.current - currentY; // positive when swiping up

      const maxDistance = typeof window !== 'undefined'
        ? Math.max(300, Math.min(window.innerHeight * 0.55, 500))
        : 400;

      const deltaProgress = displacement / maxDistance;
      const newProgress = Math.max(0, Math.min(1, touchStartProgress.current + deltaProgress));
      targetProgressRef.current = newProgress;

      startRaf();
    };

    const handleTouchEnd = () => {
      if (introState !== 'video-ended') return;
      if (touchStartY.current === null) return;
      touchStartY.current = null;

      // Momentum snapping: if swiped upward more than 20%, commit to completion!
      if (targetProgressRef.current > 0.20) {
        targetProgressRef.current = 1.0;
        startRaf();
      } else {
        targetProgressRef.current = 0;
        startRaf();
      }
    };

    // Accessible keyboard controls
    const handleKeyDown = (e: KeyboardEvent) => {
      if (introState !== 'video-ended') return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        targetProgressRef.current = 1.0;
        startRaf();
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        targetProgressRef.current = 0;
        startRaf();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false, capture: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('wheel', handleWheel, { capture: true });
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [introState, startRaf]);

  // 11. Single guarded completion handler for signature handwriting animation
  const handleSignatureComplete = () => {
    if (signatureCompleteRef.current) return;
    signatureCompleteRef.current = true;
    setIsSignatureComplete(true);
  };

  if (introState === 'complete') return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-charcoal pointer-events-auto">
      {/* Showreel Layer (z-index 10) — Pre-mounted Video & Stationary Frozen Frame */}
      <div className="absolute inset-0 z-10 h-full w-full bg-charcoal">
        <video
          ref={videoRef}
          src={featuredWork.videoUrl}
          poster={featuredWork.posterUrl}
          playsInline
          preload="auto"
          onCanPlay={handleMediaReady}
          onLoadedData={handleMediaReady}
          onLoadedMetadata={handleMediaReady}
          onEnded={handleVideoEnded}
          className="h-full w-full object-cover"
        />

        {/* Discreet SKIP INTRO Control on Showreel Layer — Revealed when loader lifts away */}
        {introState === 'video-playing' && (
          <div className="absolute bottom-8 right-8 z-50 text-off-white mix-blend-difference">
            <button
              onClick={handleSkip}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  handleSkip(e);
                }
              }}
              className="rounded-full border border-off-white/40 bg-transparent px-5 py-2 font-sans text-xs uppercase tracking-widest text-off-white transition-all hover:border-off-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-off-white cursor-pointer"
            >
              SKIP INTRO ↵
            </button>
          </div>
        )}

        {/* SCROLL TO ENTER Prompt when video ends — Fades out as hero rises */}
        {introState === 'video-ended' && (
          <div
            ref={cueRef}
            onClick={startHandoff}
            className="absolute bottom-8 left-0 right-0 z-50 flex flex-col items-center justify-center text-center cursor-pointer pointer-events-auto text-off-white mix-blend-difference transition-opacity duration-150"
          >
            <span className="font-sans text-xs uppercase tracking-[0.3em] font-semibold mb-1 text-off-white">
              SCROLL TO ENTER
            </span>
            <motion.span
              animate={{ y: [0, 5, 0] }}
              transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
              className="text-base text-off-white"
            >
              ↓
            </motion.span>
          </div>
        )}
      </div>

      {/* Signature Loader Surface (z-index 100) — Authoritative SVG with Geometry-Derived Pen Centerline Reveal */}
      <AnimatePresence>
        {(introState === 'signature' || introState === 'ready-to-enter') && (
          <motion.div
            key="signature-surface"
            initial={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-0 z-[100] bg-charcoal text-off-white pointer-events-auto overflow-hidden"
          >
            {/* Full-Viewport Accessible Interaction Target */}
            <div
              role="button"
              tabIndex={0}
              aria-label="Enter experience"
              onPointerUp={introState === 'ready-to-enter' ? handleTapToEnter : undefined}
              onKeyDown={(e) => {
                if (introState === 'ready-to-enter' && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  handleTapToEnter();
                }
              }}
              className={`absolute inset-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-off-white/30 ${
                introState === 'ready-to-enter' ? 'cursor-pointer' : 'cursor-default'
              }`}
            >
              {/* INDEPENDENT SIGNATURE ANCHOR (Absolute centered on full-viewport loader surface — 0px layout shift in all states) */}
              <div
                className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150"
                style={{ opacity: isMounted ? 1 : 0 }}
              >
                <svg
                  viewBox="100 20 2000 660"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-80 sm:w-96 md:w-[540px] h-auto text-off-white pointer-events-none"
                >
                  <defs>
                    {/* Geometry-Derived Pen Centerline Mask (1.6s, [0.76, 0, 0.24, 1]) */}
                    <mask id="authoritative-signature-mask" maskUnits="userSpaceOnUse">
                      {/* Tight pen-centerline trajectory following P -> Parmbeer -> Singh -> Flourish geometry */}
                      <motion.path
                        d="M 584 60 C 500 45, 342 75, 146 176 C 45 264, 38 290, 89 291 C 184 160, 350 81, 513 50 C 594 96, 543 217, 303 386 C 249 405, 232 415, 160 454 C 181 532, 132 666, 144 670 C 241 424, 399 346, 487 285 C 575 195, 607 88, 584 60 C 520 45, 430 442, 625 448 C 682 422, 666 453, 675 473 C 723 424, 762 403, 784 455 C 833 440, 894 440, 930 250 C 937 232, 922 216, 870 311 C 799 434, 764 456, 755 444 C 762 416, 732 403, 680 457 C 745 400, 857 448, 837 473 C 876 458, 953 431, 989 450 C 1053 414, 1080 441, 1147 414 C 1208 380, 1202 436, 1278 412 L 1329 370 C 1266 411, 1208 427, 1222 378 C 1191 337, 1170 366, 1172 380 C 1200 350, 1300 300, 1367 286 C 1380 313, 1572 333, 1618 366 C 1602 383, 1412 484, 1308 578 C 1330 586, 1492 523, 1631 370 C 1606 337, 1404 310, 1390 263 C 1472 179, 1637 73, 1748 57 C 1716 110, 1689 270, 1710 275 C 1750 300, 1824 356, 1796 375 C 1770 328, 1660 411, 1715 372 C 1756 354, 1829 362, 1742 648 C 1778 617, 1871 446, 1930 345 C 1956 331, 2008 307, 2035 365 L 2135 312"
                        stroke="white"
                        strokeWidth="220"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                        pathLength={1}
                        initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.6, ease: [0.76, 0, 0.24, 1] }}
                        onAnimationComplete={handleSignatureComplete}
                      />

                      {/* Smooth Seamless Final Coverage Safeguard */}
                      <motion.rect
                        x="0"
                        y="0"
                        width="2172"
                        height="724"
                        fill="white"
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2, delay: 1.4, ease: 'easeOut' }}
                      />
                    </mask>
                  </defs>

                  {/* Authoritative Vector Artwork from svg/sign.svg.svg */}
                  <g mask="url(#authoritative-signature-mask)" fill="currentColor">
                    <path d="M 1708.0 272.0 L 1702.0 271.0 L 1695.0 278.0 L 1689.0 291.0 L 1689.0 295.0 L 1692.0 298.0 L 1696.0 298.0 L 1709.0 282.0 L 1710.0 275.0 Z"/>
                    <path d="M 1329.0 370.0 L 1324.0 370.0 L 1294.0 393.0 L 1266.0 411.0 L 1236.0 426.0 L 1219.0 431.0 L 1213.0 431.0 L 1208.0 427.0 L 1208.0 419.0 L 1220.0 391.0 L 1222.0 378.0 L 1219.0 373.0 L 1213.0 371.0 L 1192.0 372.0 L 1192.0 369.0 L 1205.0 346.0 L 1205.0 340.0 L 1201.0 336.0 L 1191.0 337.0 L 1180.0 346.0 L 1175.0 353.0 L 1170.0 366.0 L 1173.0 376.0 L 1172.0 380.0 L 1152.0 399.0 L 1124.0 419.0 L 1106.0 428.0 L 1096.0 431.0 L 1081.0 432.0 L 1075.0 430.0 L 1068.0 422.0 L 1067.0 409.0 L 1070.0 404.0 L 1079.0 403.0 L 1091.0 398.0 L 1101.0 391.0 L 1114.0 378.0 L 1122.0 364.0 L 1122.0 354.0 L 1119.0 349.0 L 1115.0 347.0 L 1107.0 347.0 L 1099.0 350.0 L 1084.0 361.0 L 1070.0 377.0 L 1060.0 396.0 L 1038.0 416.0 L 1015.0 431.0 L 989.0 441.0 L 978.0 442.0 L 969.0 438.0 L 964.0 429.0 L 964.0 418.0 L 966.0 414.0 L 978.0 412.0 L 991.0 405.0 L 1007.0 390.0 L 1016.0 374.0 L 1016.0 365.0 L 1010.0 358.0 L 999.0 358.0 L 981.0 369.0 L 967.0 385.0 L 954.0 408.0 L 936.0 417.0 L 909.0 427.0 L 905.0 427.0 L 904.0 424.0 L 913.0 402.0 L 913.0 387.0 L 910.0 381.0 L 901.0 375.0 L 889.0 375.0 L 876.0 381.0 L 862.0 391.0 L 846.0 408.0 L 844.0 408.0 L 843.0 405.0 L 859.0 369.0 L 897.0 309.0 L 930.0 250.0 L 937.0 232.0 L 938.0 218.0 L 933.0 213.0 L 927.0 213.0 L 922.0 216.0 L 911.0 229.0 L 895.0 257.0 L 870.0 311.0 L 833.0 401.0 L 799.0 434.0 L 769.0 454.0 L 764.0 456.0 L 757.0 456.0 L 755.0 453.0 L 755.0 444.0 L 762.0 416.0 L 762.0 403.0 L 760.0 398.0 L 754.0 394.0 L 745.0 395.0 L 732.0 403.0 L 680.0 457.0 L 677.0 456.0 L 682.0 422.0 L 679.0 414.0 L 676.0 411.0 L 669.0 410.0 L 659.0 414.0 L 651.0 420.0 L 625.0 448.0 L 623.0 448.0 L 622.0 445.0 L 629.0 428.0 L 630.0 416.0 L 628.0 413.0 L 622.0 413.0 L 587.0 448.0 L 561.0 471.0 L 535.0 490.0 L 529.0 493.0 L 524.0 493.0 L 523.0 488.0 L 536.0 454.0 L 535.0 443.0 L 529.0 438.0 L 520.0 435.0 L 535.0 410.0 L 534.0 404.0 L 530.0 401.0 L 526.0 401.0 L 519.0 404.0 L 508.0 418.0 L 505.0 425.0 L 505.0 435.0 L 496.0 445.0 L 475.0 463.0 L 431.0 494.0 L 420.0 499.0 L 409.0 500.0 L 406.0 496.0 L 408.0 483.0 L 416.0 465.0 L 430.0 442.0 L 430.0 438.0 L 427.0 435.0 L 417.0 435.0 L 417.0 432.0 L 426.0 416.0 L 425.0 404.0 L 419.0 399.0 L 408.0 398.0 L 392.0 403.0 L 373.0 414.0 L 344.0 437.0 L 325.0 456.0 L 304.0 485.0 L 295.0 505.0 L 294.0 518.0 L 300.0 527.0 L 306.0 529.0 L 323.0 525.0 L 351.0 507.0 L 400.0 465.0 L 402.0 465.0 L 403.0 468.0 L 395.0 490.0 L 395.0 499.0 L 397.0 504.0 L 406.0 510.0 L 413.0 510.0 L 424.0 507.0 L 446.0 495.0 L 469.0 479.0 L 510.0 443.0 L 521.0 446.0 L 525.0 450.0 L 525.0 454.0 L 513.0 486.0 L 513.0 498.0 L 517.0 503.0 L 525.0 504.0 L 544.0 494.0 L 566.0 477.0 L 609.0 436.0 L 611.0 436.0 L 612.0 440.0 L 597.0 480.0 L 598.0 488.0 L 605.0 489.0 L 612.0 482.0 L 642.0 442.0 L 661.0 423.0 L 666.0 420.0 L 671.0 422.0 L 671.0 432.0 L 666.0 453.0 L 666.0 468.0 L 668.0 471.0 L 675.0 473.0 L 683.0 469.0 L 723.0 424.0 L 746.0 404.0 L 750.0 404.0 L 752.0 406.0 L 751.0 418.0 L 745.0 442.0 L 745.0 458.0 L 748.0 463.0 L 754.0 466.0 L 767.0 464.0 L 784.0 455.0 L 814.0 431.0 L 819.0 429.0 L 820.0 433.0 L 807.0 468.0 L 808.0 473.0 L 813.0 473.0 L 833.0 440.0 L 853.0 413.0 L 874.0 393.0 L 891.0 384.0 L 898.0 385.0 L 902.0 389.0 L 903.0 393.0 L 900.0 410.0 L 891.0 427.0 L 883.0 436.0 L 857.0 448.0 L 840.0 460.0 L 835.0 468.0 L 837.0 473.0 L 847.0 474.0 L 857.0 470.0 L 876.0 458.0 L 894.0 440.0 L 950.0 417.0 L 953.0 418.0 L 953.0 431.0 L 957.0 440.0 L 963.0 446.0 L 971.0 450.0 L 989.0 450.0 L 1008.0 444.0 L 1030.0 432.0 L 1053.0 414.0 L 1056.0 415.0 L 1059.0 429.0 L 1067.0 437.0 L 1080.0 441.0 L 1099.0 439.0 L 1124.0 429.0 L 1147.0 414.0 L 1170.0 394.0 L 1182.0 381.0 L 1208.0 380.0 L 1211.0 382.0 L 1198.0 417.0 L 1197.0 428.0 L 1202.0 436.0 L 1209.0 439.0 L 1218.0 439.0 L 1246.0 430.0 L 1278.0 412.0 L 1319.0 382.0 L 1328.0 374.0 Z"/>
                    <path d="M 2054.0 142.0 L 2046.0 142.0 L 2038.0 146.0 L 2019.0 167.0 L 2002.0 194.0 L 1985.0 227.0 L 1945.0 320.0 L 1900.0 363.0 L 1898.0 363.0 L 1897.0 360.0 L 1910.0 310.0 L 1910.0 303.0 L 1907.0 300.0 L 1903.0 300.0 L 1898.0 305.0 L 1895.0 305.0 L 1889.0 301.0 L 1878.0 301.0 L 1867.0 307.0 L 1853.0 321.0 L 1841.0 339.0 L 1824.0 356.0 L 1812.0 366.0 L 1796.0 375.0 L 1791.0 373.0 L 1791.0 365.0 L 1797.0 339.0 L 1797.0 331.0 L 1792.0 323.0 L 1782.0 322.0 L 1770.0 328.0 L 1742.0 357.0 L 1739.0 356.0 L 1739.0 353.0 L 1746.0 338.0 L 1747.0 332.0 L 1744.0 328.0 L 1740.0 328.0 L 1736.0 331.0 L 1727.0 348.0 L 1700.0 376.0 L 1673.0 398.0 L 1667.0 401.0 L 1662.0 401.0 L 1660.0 399.0 L 1660.0 395.0 L 1665.0 377.0 L 1674.0 357.0 L 1685.0 339.0 L 1685.0 336.0 L 1683.0 333.0 L 1677.0 332.0 L 1669.0 341.0 L 1656.0 370.0 L 1650.0 390.0 L 1651.0 404.0 L 1655.0 409.0 L 1660.0 411.0 L 1670.0 409.0 L 1680.0 403.0 L 1715.0 372.0 L 1717.0 372.0 L 1718.0 375.0 L 1712.0 390.0 L 1712.0 398.0 L 1714.0 400.0 L 1720.0 400.0 L 1756.0 354.0 L 1773.0 337.0 L 1781.0 332.0 L 1786.0 334.0 L 1786.0 342.0 L 1782.0 356.0 L 1780.0 372.0 L 1782.0 380.0 L 1787.0 384.0 L 1797.0 384.0 L 1802.0 382.0 L 1829.0 362.0 L 1832.0 363.0 L 1831.0 368.0 L 1835.0 377.0 L 1840.0 379.0 L 1847.0 378.0 L 1866.0 366.0 L 1886.0 345.0 L 1889.0 346.0 L 1880.0 383.0 L 1838.0 426.0 L 1804.0 467.0 L 1776.0 506.0 L 1748.0 555.0 L 1737.0 580.0 L 1727.0 615.0 L 1726.0 635.0 L 1728.0 642.0 L 1733.0 647.0 L 1742.0 648.0 L 1756.0 640.0 L 1778.0 617.0 L 1802.0 584.0 L 1831.0 535.0 L 1851.0 494.0 L 1871.0 446.0 L 1892.0 381.0 L 1930.0 345.0 L 1933.0 346.0 L 1919.0 380.0 L 1918.0 389.0 L 1920.0 391.0 L 1923.0 391.0 L 1927.0 387.0 L 1938.0 368.0 L 1961.0 338.0 L 1985.0 314.0 L 1998.0 305.0 L 2006.0 304.0 L 2008.0 307.0 L 2008.0 319.0 L 2005.0 334.0 L 2005.0 348.0 L 2007.0 354.0 L 2014.0 362.0 L 2022.0 365.0 L 2035.0 365.0 L 2105.0 333.0 L 2135.0 312.0 L 2134.0 309.0 L 2130.0 309.0 L 2090.0 334.0 L 2055.0 351.0 L 2038.0 356.0 L 2024.0 356.0 L 2017.0 349.0 L 2016.0 332.0 L 2019.0 317.0 L 2019.0 304.0 L 2017.0 299.0 L 2010.0 294.0 L 2000.0 295.0 L 1986.0 303.0 L 1956.0 331.0 L 1953.0 330.0 L 1966.0 302.0 L 2018.0 228.0 L 2051.0 175.0 L 2059.0 155.0 L 2059.0 148.0 Z"/>
                    <path d="M 1741.0 49.0 L 1723.0 43.0 L 1705.0 43.0 L 1678.0 48.0 L 1629.0 66.0 L 1586.0 88.0 L 1540.0 116.0 L 1472.0 166.0 L 1425.0 207.0 L 1388.0 247.0 L 1367.0 286.0 L 1368.0 300.0 L 1370.0 304.0 L 1380.0 313.0 L 1395.0 319.0 L 1421.0 323.0 L 1526.0 326.0 L 1572.0 333.0 L 1587.0 338.0 L 1604.0 348.0 L 1616.0 361.0 L 1618.0 366.0 L 1618.0 373.0 L 1602.0 383.0 L 1453.0 460.0 L 1412.0 484.0 L 1369.0 512.0 L 1340.0 534.0 L 1314.0 559.0 L 1308.0 570.0 L 1308.0 578.0 L 1312.0 583.0 L 1316.0 585.0 L 1330.0 586.0 L 1367.0 578.0 L 1426.0 556.0 L 1492.0 523.0 L 1541.0 492.0 L 1586.0 456.0 L 1615.0 423.0 L 1621.0 414.0 L 1629.0 395.0 L 1631.0 386.0 L 1631.0 370.0 L 1625.0 355.0 L 1606.0 337.0 L 1587.0 328.0 L 1564.0 322.0 L 1535.0 318.0 L 1420.0 313.0 L 1404.0 310.0 L 1387.0 303.0 L 1381.0 294.0 L 1382.0 279.0 L 1390.0 263.0 L 1402.0 247.0 L 1438.0 209.0 L 1472.0 179.0 L 1537.0 130.0 L 1588.0 98.0 L 1637.0 73.0 L 1678.0 58.0 L 1704.0 53.0 L 1716.0 53.0 L 1729.0 57.0 L 1736.0 66.0 L 1736.0 74.0 L 1732.0 86.0 L 1718.0 110.0 L 1677.0 158.0 L 1617.0 216.0 L 1617.0 218.0 L 1621.0 218.0 L 1673.0 173.0 L 1716.0 129.0 L 1735.0 105.0 L 1746.0 85.0 L 1750.0 72.0 L 1748.0 57.0 Z"/>
                    <path d="M 584.0 60.0 L 570.0 52.0 L 549.0 45.0 L 520.0 41.0 L 496.0 41.0 L 462.0 44.0 L 423.0 51.0 L 378.0 63.0 L 342.0 75.0 L 288.0 97.0 L 252.0 114.0 L 180.0 154.0 L 146.0 176.0 L 96.0 213.0 L 71.0 235.0 L 45.0 264.0 L 38.0 275.0 L 36.0 282.0 L 37.0 290.0 L 42.0 295.0 L 47.0 297.0 L 64.0 297.0 L 89.0 291.0 L 89.0 288.0 L 82.0 288.0 L 55.0 292.0 L 48.0 290.0 L 45.0 287.0 L 44.0 282.0 L 52.0 266.0 L 69.0 246.0 L 97.0 221.0 L 131.0 195.0 L 184.0 160.0 L 262.0 118.0 L 316.0 94.0 L 350.0 81.0 L 394.0 67.0 L 442.0 56.0 L 476.0 51.0 L 513.0 50.0 L 531.0 52.0 L 557.0 59.0 L 571.0 66.0 L 586.0 80.0 L 594.0 96.0 L 594.0 127.0 L 586.0 151.0 L 575.0 173.0 L 543.0 217.0 L 504.0 256.0 L 447.0 302.0 L 384.0 343.0 L 303.0 386.0 L 254.0 408.0 L 250.0 408.0 L 249.0 405.0 L 299.0 283.0 L 321.0 217.0 L 333.0 172.0 L 332.0 165.0 L 329.0 162.0 L 323.0 162.0 L 321.0 164.0 L 311.0 208.0 L 296.0 255.0 L 232.0 415.0 L 216.0 424.0 L 164.0 445.0 L 158.0 450.0 L 160.0 454.0 L 164.0 454.0 L 217.0 433.0 L 223.0 433.0 L 181.0 532.0 L 148.0 616.0 L 132.0 666.0 L 134.0 673.0 L 141.0 674.0 L 144.0 670.0 L 174.0 581.0 L 212.0 489.0 L 241.0 424.0 L 303.0 397.0 L 353.0 372.0 L 399.0 346.0 L 447.0 315.0 L 487.0 285.0 L 524.0 253.0 L 553.0 223.0 L 575.0 195.0 L 596.0 160.0 L 605.0 139.0 L 610.0 118.0 L 610.0 100.0 L 607.0 88.0 L 596.0 70.0 Z"/>
                  </g>
                </svg>
              </div>

              {/* INDEPENDENT TAP CUE ANCHOR */}
              {introState === 'ready-to-enter' && (
                <motion.span
                  initial={{ opacity: 0.45 }}
                  animate={{ opacity: [0.45, 0.70, 0.45] }}
                  transition={{ opacity: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' } }}
                  className="absolute bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 font-sans text-xs tracking-[0.18em] uppercase text-off-white/80 font-semibold pointer-events-none"
                >
                  TAP ANYWHERE TO ENTER
                </motion.span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default IntroExperience;

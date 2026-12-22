'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useIsClient } from '@/hooks/useIsClient';
import { defaultMediaConfig, type MediaConfig } from '@/lib/media-config';
import { EASE_SHUTTER, defaultIntroConfig, type IntroState } from '@/lib/intro-state';
import { SignatureReveal } from './SignatureReveal';
import { ShowreelLayer } from './ShowreelLayer';
import { EnterPrompt } from './EnterPrompt';
import { SkipIntroButton } from './SkipIntroButton';
import { AudioRecoveryModal } from './AudioRecoveryModal';
import { FilmGrainOverlay } from '@/components/shared/FilmGrainOverlay';

export interface IntroExperienceProps {
  onComplete?: (reason: 'ended' | 'skipped') => void;
  onHandoffStart?: (reason: 'ended' | 'skipped') => void;
  mediaConfig?: MediaConfig;
  className?: string;
}

export function IntroExperience({
  onComplete,
  onHandoffStart,
  mediaConfig = defaultMediaConfig,
  className = '',
}: IntroExperienceProps) {
  const [introState, setIntroState] = useState<IntroState>('SIGNATURE_DRAWING');
  const isMounted = useIsClient();
  const [isCurtainMounted, setIsCurtainMounted] = useState(true);
  const [isSignatureDone, setIsSignatureDone] = useState(false);
  const [isMediaReady, setIsMediaReady] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showAudioRecovery, setShowAudioRecovery] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const hasEnteredRef = useRef(false);
  const hasCompletedRef = useRef(false);
  const curtainExitedRef = useRef(false);
  const originalOverflowRef = useRef<string>('');
  const prefersReducedMotion = useReducedMotion();
  const signatureComplete = isSignatureDone || prefersReducedMotion;

  // 1. Lock body scrolling while Intro and Showreel are active
  useEffect(() => {
    if (typeof document === 'undefined') return;
    originalOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const videoEl = videoRef.current;

    return () => {
      document.body.style.overflow = originalOverflowRef.current || '';
      if (videoEl) {
        videoEl.pause();
      }
    };
  }, []);

  // 2. Prevent wheel, touchmove, and keyboard scrolling while showreel is active
  useEffect(() => {
    if (introState === 'COMPLETE') return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.cancelable) {
        e.preventDefault();
      }
      e.stopPropagation();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) {
        e.preventDefault();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false, capture: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false, capture: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('wheel', handleWheel, { capture: true });
      window.removeEventListener('touchmove', handleTouchMove, { capture: true });
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [introState]);

  // 3. Deterministic signature completion timer fallback (1.8s)
  useEffect(() => {
    if (prefersReducedMotion) return;

    const signatureTimer = setTimeout(() => {
      setIsSignatureDone(true);
    }, 1800);

    return () => clearTimeout(signatureTimer);
  }, [prefersReducedMotion]);

  // 4. Transition to READY_TO_ENTER when signature and media are both ready
  useEffect(() => {
    if (hasCompletedRef.current || hasEnteredRef.current) return;

    if (signatureComplete && isMediaReady) {
      const timer = setTimeout(() => {
        setIntroState((prev) =>
          prev === 'SIGNATURE_DRAWING' || prev === 'WAITING_FOR_MEDIA' ? 'READY_TO_ENTER' : prev
        );
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [signatureComplete, isMediaReady]);

  // 5. Safety fallback: never trap the user if media is taking abnormally long (> 2.5s)
  useEffect(() => {
    if (hasCompletedRef.current || hasEnteredRef.current) return;

    const safetyTimer = setTimeout(() => {
      setIsMediaReady(true);
      setIntroState((prev) =>
        prev === 'WAITING_FOR_MEDIA' || prev === 'SIGNATURE_DRAWING' ? 'READY_TO_ENTER' : prev
      );
    }, 2500);

    return () => clearTimeout(safetyTimer);
  }, []);

  // 6. Media readiness callbacks
  const handleMediaCanPlay = useCallback(() => {
    setIsMediaReady(true);
  }, []);

  const handleMediaLoadedData = useCallback(() => {
    setIsMediaReady(true);
  }, []);

  const handleMediaError = useCallback(() => {
    setIsMediaReady(true);
  }, []);

  // 7. Signature animation complete callback from SVG mask
  const handleSignatureComplete = useCallback(() => {
    setIsSignatureDone(true);
  }, []);

  // 8. User activation handler: TAP TO ENTER
  const handleTapToEnter = useCallback(() => {
    if (hasEnteredRef.current || hasCompletedRef.current) return;
    if (introState !== 'READY_TO_ENTER') return;
    hasEnteredRef.current = true;

    const video = videoRef.current;
    if (!video) {
      setIntroState('REVEALING_SHOWREEL');
      return;
    }

    // SYNCHRONOUS execution in user gesture
    video.muted = isMuted;
    video.volume = 1;

    setIntroState('STARTING_PLAYBACK');

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIntroState('REVEALING_SHOWREEL');
        })
        .catch((err: unknown) => {
          console.warn('[IntroExperience] Playback rejected by browser policy:', err);
          hasEnteredRef.current = false;
          setShowAudioRecovery(true);
          setIntroState('AUDIO_BLOCKED');
        });
    } else {
      setIntroState('REVEALING_SHOWREEL');
    }
  }, [introState, isMuted]);

  // 9. Audio Recovery actions
  const handleRetryWithSound = useCallback(() => {
    setShowAudioRecovery(false);
    hasEnteredRef.current = true;
    const video = videoRef.current;
    if (video) {
      video.muted = false;
      video.volume = 1;
      const promise = video.play();
      if (promise !== undefined) {
        promise
          .then(() => {
            setIntroState('REVEALING_SHOWREEL');
          })
          .catch(() => {
            video.muted = true;
            video.play()
              .then(() => {
                setIsMuted(true);
                setIntroState('REVEALING_SHOWREEL');
              })
              .catch(() => {
                setIntroState('REVEALING_SHOWREEL');
              });
          });
      }
    } else {
      setIntroState('REVEALING_SHOWREEL');
    }
  }, []);

  const handleContinueMuted = useCallback(() => {
    setShowAudioRecovery(false);
    hasEnteredRef.current = true;
    setIsMuted(true);
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.play()
        .then(() => {
          setIntroState('REVEALING_SHOWREEL');
        })
        .catch(() => {
          setIntroState('REVEALING_SHOWREEL');
        });
    } else {
      setIntroState('REVEALING_SHOWREEL');
    }
  }, []);

  // 10. Curtain upward reveal complete — Idempotent unmount guard
  const handleCurtainExitComplete = useCallback(() => {
    if (curtainExitedRef.current) return;
    curtainExitedRef.current = true;
    setIsCurtainMounted(false);
    setIntroState('SHOWREEL_PLAYING');
  }, []);

  // 11. Finalize / Handoff
  const handleFinalize = useCallback((reason: 'ended' | 'skipped') => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;

    if (onHandoffStart) {
      setIntroState('HANDOFF');
      onHandoffStart(reason);
    } else {
      if (videoRef.current) {
        videoRef.current.pause();
      }
      if (typeof document !== 'undefined') {
        document.body.style.overflow = originalOverflowRef.current || '';
      }
      setIntroState('COMPLETE');
      onComplete?.(reason);
    }
  }, [onComplete, onHandoffStart]);

  const handleVideoEnded = useCallback(() => {
    handleFinalize('ended');
  }, [handleFinalize]);

  const handleSkipIntro = useCallback(() => {
    handleFinalize('skipped');
  }, [handleFinalize]);

  if (introState === 'COMPLETE') {
    return null;
  }

  const isRevealing = introState === 'REVEALING_SHOWREEL';
  const isHandoffUnderlay = introState === 'HANDOFF';

  const videoSource = mediaConfig.videoSrc || mediaConfig.videoUrl || '/showreel.mp4';
  // Dedicated showreel poster at public/showreel-poster.webp (recommended 1920x1080)
  const posterSource = mediaConfig.posterSrc || mediaConfig.posterUrl || '/showreel-poster.webp';

  return (
    <div
      className={`fixed inset-0 ${isHandoffUnderlay ? 'z-10 pointer-events-none' : 'z-50'} w-full h-[100dvh] overflow-hidden bg-[#09090C] select-none ${className}`}
      role="region"
      aria-label="Portfolio Introduction Experience"
    >
      {/* 1. Underlying Showreel Layer (Stationary, pre-mounted, zero flash) */}
      <ShowreelLayer
        videoRef={videoRef}
        videoSrc={videoSource}
        posterSrc={posterSource}
        isMuted={isMuted}
        onCanPlay={handleMediaCanPlay}
        onLoadedData={handleMediaLoadedData}
        onError={handleMediaError}
        onEnded={handleVideoEnded}
      />

      {/* 2. Skip Intro Button (Appears during SHOWREEL_PLAYING or REVEALING_SHOWREEL) */}
      {(introState === 'SHOWREEL_PLAYING' || isRevealing) && (
        <SkipIntroButton onSkip={handleSkipIntro} />
      )}

      {/* 3. Audio Recovery Modal (If unmuted autoplay blocked) */}
      {showAudioRecovery && (
        <AudioRecoveryModal
          onRetryWithAudio={handleRetryWithSound}
          onContinueMuted={handleContinueMuted}
        />
      )}

      {/* 4. Upward Curtain Surface (Signature & Enter Prompt) */}
      {isCurtainMounted && (
        <motion.div
          key="signature-curtain-surface"
          id="signature-curtain"
          data-testid="signature-curtain"
          initial={{ y: '0%', opacity: 1 }}
          animate={
            prefersReducedMotion
              ? { y: '0%', opacity: isRevealing ? 0 : 1 }
              : { y: isRevealing ? '-100%' : '0%', opacity: 1 }
          }
          transition={{
            duration: prefersReducedMotion ? 0.55 : defaultIntroConfig.curtainDurationSec,
            ease: EASE_SHUTTER,
          }}
          onAnimationComplete={(definition) => {
            const def =
              typeof definition === 'object' && definition !== null
                ? (definition as Record<string, unknown>)
                : null;
            const isExitCompletion =
              isRevealing &&
              def !== null &&
              (def.y === '-100%' || (prefersReducedMotion && def.opacity === 0));

            if (isExitCompletion) {
              handleCurtainExitComplete();
            }
          }}
          style={{
            willChange: 'transform, opacity',
            pointerEvents: introState === 'REVEALING_SHOWREEL' ? 'none' : 'auto',
          }}
          className="absolute inset-0 z-40 bg-[#09090C] bg-[radial-gradient(circle_at_50%_45%,#15151E_0%,#09090C_76%)] text-[#FAF9F6] overflow-hidden"
        >
          <FilmGrainOverlay surface="dark" />
          {/* Native Accessible Button Covering the Viewport */}
          <button
            type="button"
            aria-label={introState === 'READY_TO_ENTER' ? 'Enter experience' : 'Intro experience'}
            disabled={introState !== 'READY_TO_ENTER'}
            onClick={introState === 'READY_TO_ENTER' ? handleTapToEnter : undefined}
            onKeyDown={(e) => {
              if (introState === 'READY_TO_ENTER' && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                handleTapToEnter();
              }
            }}
            style={{
              pointerEvents: introState === 'READY_TO_ENTER' ? 'auto' : 'none',
            }}
            className={`absolute inset-0 w-full h-full bg-transparent border-none p-0 m-0 text-left cursor-default focus:outline-none ${
              introState === 'READY_TO_ENTER'
                ? 'cursor-pointer focus-visible:ring-1 focus-visible:ring-[#F7F6F2]/40'
                : ''
            }`}
          >
            {/* Center Signature Anchor */}
            <SignatureReveal
              isMounted={isMounted}
              reducedMotion={prefersReducedMotion}
              onAnimationComplete={handleSignatureComplete}
            />

            {/* Bottom Enter Prompt — Glides upward as part of the curtain */}
            {(introState === 'READY_TO_ENTER' ||
              introState === 'STARTING_PLAYBACK' ||
              introState === 'REVEALING_SHOWREEL') && (
              <EnterPrompt reducedMotion={prefersReducedMotion} />
            )}
          </button>
        </motion.div>
      )}
    </div>
  );
}

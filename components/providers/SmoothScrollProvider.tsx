"use client";

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { useReducedMotion } from 'framer-motion';
import Lenis from 'lenis';
import { getSectionTargetY, editorialEasing } from '@/components/navigation/sectionRegistry';

interface ScrollToOptions {
  offset?: number;
  duration?: number;
  immediate?: boolean;
  lock?: boolean;
  onComplete?: () => void;
}

interface SmoothScrollContextValue {
  lenis: Lenis | null;
  scrollTo: (target: string | number | HTMLElement, options?: ScrollToOptions) => void;
  stop: () => void;
  start: () => void;
  resize: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  lenis: null,
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
  resize: () => {},
});

export const useSmoothScroll = () => useContext(SmoothScrollContext);

interface SmoothScrollProviderProps {
  children: React.ReactNode;
}

export const SmoothScrollProvider: React.FC<SmoothScrollProviderProps> = ({ children }) => {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const isStoppedManuallyRef = useRef<boolean>(false);

  useEffect(() => {
    // If client prefers reduced motion or SSR, disable smooth scroll layer
    if (typeof window === 'undefined' || shouldReduceMotion) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
        setLenisInstance(null);
      }
      return;
    }

    // Initialize Lenis as the authoritative animated scroller
    // smoothWheel: false ensures wheel events are discrete and threshold-driven
    const lenis = new Lenis({
      duration: 0.65,
      easing: editorialEasing,
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: false,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.0,
      syncTouch: false,
      infinite: false,
    });

    lenisRef.current = lenis;
    setLenisInstance(lenis);

    // Continuous RAF clock synchronization
    const update = (time: number) => {
      lenis.raf(time);
      rafIdRef.current = requestAnimationFrame(update);
    };

    rafIdRef.current = requestAnimationFrame(update);

    // Handle document resize events
    const handleResize = () => {
      lenis.resize();
    };
    window.addEventListener('resize', handleResize, { passive: true });

    // Listen to Connect Modal and body overflow lock events
    const handleConnectStateChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ isOpen: boolean }>;
      if (customEvent.detail && typeof customEvent.detail.isOpen === 'boolean') {
        if (customEvent.detail.isOpen) {
          lenis.stop();
        } else if (!isStoppedManuallyRef.current) {
          lenis.start();
        }
      }
    };
    window.addEventListener('parmbeer-connect-state-change', handleConnectStateChange);

    // MutationObserver to pause Lenis if document.body.style.overflow is 'hidden'
    const observer = new MutationObserver(() => {
      if (document.body.style.overflow === 'hidden') {
        lenis.stop();
      } else if (!isStoppedManuallyRef.current) {
        lenis.start();
      }
    });

    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['style'],
    });

    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('parmbeer-connect-state-change', handleConnectStateChange);
      observer.disconnect();
      lenis.destroy();
      lenisRef.current = null;
      setLenisInstance(null);
    };
  }, [shouldReduceMotion]);

  // Handle route change scroll synchronization with Next.js App Router
  useEffect(() => {
    if (!lenisRef.current || typeof window === 'undefined') return;

    if (window.location.hash) {
      const targetId = window.location.hash.substring(1);
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        const timeout = setTimeout(() => {
          if (!lenisRef.current) return;
          const resolvedTarget = getSectionTargetY(targetEl);
          lenisRef.current.scrollTo(resolvedTarget, { immediate: true });
        }, 50);
        return () => clearTimeout(timeout);
      }
    }

    // Default: Reset scroll to top on page route transition
    lenisRef.current.scrollTo(0, { immediate: true });
  }, [pathname]);

  const scrollTo = useCallback(
    (target: string | number | HTMLElement, options?: ScrollToOptions) => {
      const resolvedTarget = getSectionTargetY(target);

      if (lenisRef.current) {
        // Ensure lenis is active before starting animation
        lenisRef.current.start();
        lenisRef.current.scrollTo(resolvedTarget, {
          offset: options?.offset ?? 0,
          duration: options?.duration ?? 0.65,
          easing: editorialEasing,
          immediate: options?.immediate ?? false,
          lock: options?.lock ?? false,
          onComplete: options?.onComplete,
        });
      } else if (typeof window !== 'undefined') {
        // Fallback for reduced-motion
        window.scrollTo({
          top: resolvedTarget,
          behavior: options?.immediate ? 'auto' : 'smooth',
        });
        if (options?.onComplete) {
          setTimeout(options.onComplete, 250);
        }
      }
    },
    []
  );

  const stop = useCallback(() => {
    isStoppedManuallyRef.current = true;
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    isStoppedManuallyRef.current = false;
    lenisRef.current?.start();
  }, []);

  const resize = useCallback(() => {
    lenisRef.current?.resize();
  }, []);

  return (
    <SmoothScrollContext.Provider value={{ lenis: lenisInstance, scrollTo, stop, start, resize }}>
      {children}
    </SmoothScrollContext.Provider>
  );
};

export default SmoothScrollProvider;

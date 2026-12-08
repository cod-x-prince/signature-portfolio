"use client";

import { useState, useEffect, useRef } from 'react';
import { useIsClient } from '@/hooks/useIsClient';
import { editorialNavItems } from '@/content/navigation';

export type ScrollDirection = 'up' | 'down' | 'idle';

interface UseActiveSectionReturn {
  activeSection: string;
  scrollDirection: ScrollDirection;
}

export const useActiveSection = (sectionIds: string[]): UseActiveSectionReturn => {
  const isClient = useIsClient();
  const pathname = isClient ? window.location.pathname : '/';
  const initialSection = sectionIds[0] || 'intro';
  const [activeSection, setActiveSection] = useState<string>(initialSection);
  const [scrollDirection, setScrollDirection] = useState<ScrollDirection>('idle');

  const resolvedActiveSection =
    pathname !== '/'
      ? editorialNavItems.find((item) => item.route === pathname)?.sectionId ?? activeSection
      : activeSection;

  const lastScrollYRef = useRef<number>(0);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeSectionRef = useRef<string>(initialSection);

  useEffect(() => {
    activeSectionRef.current = resolvedActiveSection;
  }, [resolvedActiveSection]);

  // High-performance candidate intersection + reading-line calculation
  useEffect(() => {
    if (pathname !== '/' || typeof window === 'undefined') return;

    let isSubscribed = true;

    const calculateWinner = () => {
      if (!isSubscribed) return;

      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;

      // Track scroll direction
      const deltaY = scrollY - lastScrollYRef.current;
      if (Math.abs(deltaY) > 2) {
        setScrollDirection(deltaY > 0 ? 'down' : 'up');
      }
      lastScrollYRef.current = scrollY;

      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      scrollTimeoutRef.current = setTimeout(() => {
        if (isSubscribed) setScrollDirection('idle');
      }, 250);

      // Top of page edge case
      if (scrollY < 120) {
        const topSection = sectionIds.includes('intro') ? 'intro' : (sectionIds[0] || 'intro');
        if (activeSectionRef.current !== topSection) {
          setActiveSection(topSection);
        }
        return;
      }

      // Bottom of page edge case
      if (windowHeight + scrollY >= documentHeight - 60) {
        const bottomSection = sectionIds.includes('contact')
          ? 'contact'
          : (sectionIds[sectionIds.length - 1] || 'how-i-work');
        if (activeSectionRef.current !== bottomSection) {
          setActiveSection(bottomSection);
        }
        return;
      }

      // 35% reading line from top of viewport
      const activationLineY = windowHeight * 0.35;

      let winningSection: string | null = null;
      let minDistance = Infinity;

      for (const id of sectionIds) {
        const el = document.getElementById(id) || (id === 'intro' ? document.getElementById('hero-you-me') : null);
        if (!el) continue;

        const rect = el.getBoundingClientRect();

        // Check if section encompasses the activation line
        if (rect.top <= activationLineY && rect.bottom >= activationLineY) {
          winningSection = id;
          break;
        }

        // Distance from center to activation line
        const sectionCenterY = (rect.top + rect.bottom) / 2;
        const distance = Math.abs(sectionCenterY - activationLineY);

        if (distance < minDistance) {
          minDistance = distance;
          winningSection = id;
        }
      }

      if (winningSection && winningSection !== activeSectionRef.current) {
        setActiveSection(winningSection);
      }
    };

    let isTicking = false;
    let rafWinnerId: number | null = null;

    const requestCalculateWinner = () => {
      if (!isSubscribed) return;
      if (!isTicking) {
        isTicking = true;
        rafWinnerId = requestAnimationFrame(() => {
          calculateWinner();
          isTicking = false;
        });
      }
    };

    calculateWinner();

    window.addEventListener('scroll', requestCalculateWinner, { passive: true });
    window.addEventListener('resize', requestCalculateWinner, { passive: true });

    return () => {
      isSubscribed = false;
      if (rafWinnerId !== null) cancelAnimationFrame(rafWinnerId);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
      window.removeEventListener('scroll', requestCalculateWinner);
      window.removeEventListener('resize', requestCalculateWinner);
    };
  }, [sectionIds, pathname]);

  return { activeSection: resolvedActiveSection, scrollDirection };
};

export default useActiveSection;

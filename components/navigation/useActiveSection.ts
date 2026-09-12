"use client";

import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { editorialNavItems } from '@/content/navigation';

export type ScrollDirection = 'up' | 'down' | 'idle';

interface UseActiveSectionReturn {
  activeSection: string;
  scrollDirection: ScrollDirection;
}

export const useActiveSection = (sectionIds: string[]): UseActiveSectionReturn => {
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState<string>('intro');
  const [scrollDirection, setScrollDirection] = useState<ScrollDirection>('idle');

  const lastScrollYRef = useRef<number>(0);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeSectionRef = useRef<string>('intro');

  // Keep ref in sync to avoid stale closures in listeners
  useEffect(() => {
    activeSectionRef.current = activeSection;
  }, [activeSection]);

  // 1. Route-aware section resolution for non-home routes
  useEffect(() => {
    if (pathname !== '/') {
      const matched = editorialNavItems.find((item) => item.route === pathname);
      if (matched) {
        setActiveSection(matched.sectionId);
      }
      return;
    }
  }, [pathname]);

  // 2. High-performance candidate intersection + viewport reading-line winner algorithm for homepage
  useEffect(() => {
    if (pathname !== '/' || typeof window === 'undefined') return;

    let isSubscribed = true;

    // IntersectionObserver collects candidate visible sections
    const intersectingSet = new Set<string>();

    const calculateWinner = () => {
      if (!isSubscribed) return;

      const scrollY = window.scrollY;
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;

      // Edge cases: top and bottom of document
      if (scrollY < 80) {
        if (activeSectionRef.current !== 'intro') {
          setActiveSection('intro');
        }
        return;
      }

      if (windowHeight + scrollY >= documentHeight - 60) {
        if (activeSectionRef.current !== 'contact') {
          setActiveSection('contact');
        }
        return;
      }

      // Viewport reading lines (35% from the top, 50% from the left)
      const activationLineY = windowHeight * 0.35;
      const activationLineX = windowWidth * 0.5;

      let winningSection: string | null = null;
      let minDistance = Infinity;

      // Check all registered sections
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;

        const rect = el.getBoundingClientRect();

        // 2D Spatial Hit Test: Must intersect both vertical and horizontal viewport reading axes
        const isVerticallyActive = rect.top <= activationLineY && rect.bottom >= activationLineY;
        const isHorizontallyActive = rect.left <= activationLineX && rect.right >= activationLineX;

        if (isVerticallyActive && isHorizontallyActive) {
          winningSection = id;
          break;
        }

        // Distance metric combining 2D offsets
        const sectionCenterX = (rect.left + rect.right) / 2;
        const sectionCenterY = (rect.top + rect.bottom) / 2;
        const distance = Math.hypot(sectionCenterX - activationLineX, sectionCenterY - activationLineY);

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

    // Observer setup with rootMargin
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id;
          if (entry.isIntersecting) {
            intersectingSet.add(id);
          } else {
            intersectingSet.delete(id);
          }
        });
        requestCalculateWinner();
      },
      {
        root: null,
        rootMargin: '-20% 0px -30% 0px',
        threshold: [0, 0.15, 0.5, 0.85],
      }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    // Scroll listener for scrollDirection & continuous reading line verification
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollYRef.current;

      if (Math.abs(delta) > 4) {
        setScrollDirection(delta > 0 ? 'down' : 'up');
        lastScrollYRef.current = currentScrollY;

        if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
        scrollTimeoutRef.current = setTimeout(() => {
          if (isSubscribed) setScrollDirection('idle');
        }, 150);
      }

      requestCalculateWinner();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    // Initial check
    calculateWinner();

    return () => {
      isSubscribed = false;
      if (rafWinnerId) cancelAnimationFrame(rafWinnerId);
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, [pathname, sectionIds]);

  return { activeSection, scrollDirection };
};

export default useActiveSection;

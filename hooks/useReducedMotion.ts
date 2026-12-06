'use client';

import { useSyncExternalStore } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener('change', onStoreChange);
  return () => mediaQuery.removeEventListener('change', onStoreChange);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (
    params.get('motion') === 'full' ||
    params.get('animate') === 'true' ||
    params.get('reduced') === 'false'
  ) {
    return false;
  }
  if (params.get('reduced') === 'true' || params.get('motion') === 'reduced') {
    return true;
  }
  if (typeof window.matchMedia !== 'function') return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Honors the OS `prefers-reduced-motion` media query with live change updates,
 * while permitting explicit URL overrides (`?reduced=true` / `?motion=reduced` or
 * `?motion=full` / `?reduced=false`) for automated verification and testing.
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, getReducedMotionSnapshot, () => false);
}

export const useReducedMotion = usePrefersReducedMotion;

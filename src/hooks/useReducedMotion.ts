'use client';

import { useSyncExternalStore } from 'react';

const subscribeNoop = () => () => {};

/**
 * Evaluates explicit reduced-motion URL overrides.
 * Defaults to `false` so host OS animation settings (e.g. Windows Animation Effects off)
 * do not disable the portfolio's core transitions, while honoring `?reduced=true` or
 * `?motion=reduced` for explicit reduced-motion testing.
 */
export function getReducedMotionSnapshot(): boolean {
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
  return false;
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeNoop, getReducedMotionSnapshot, () => false);
}

export const useReducedMotion = usePrefersReducedMotion;

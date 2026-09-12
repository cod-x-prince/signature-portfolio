/**
 * Authoritative Section Registry & Coordinate Resolver
 * Provides 100% exact scroll target calculation for discrete section navigation.
 */

export const SECTION_IDS = ['intro', 'work', 'for', 'method', 'about', 'contact'] as const;

export type SectionId = typeof SECTION_IDS[number];

/**
 * High-precision Cubic Bezier easing: cubic-bezier(0.76, 0, 0.24, 1)
 */
export function createCubicBezier(x1: number, y1: number, x2: number, y2: number) {
  return function (x: number): number {
    if (x <= 0) return 0;
    if (x >= 1) return 1;

    let t = x;
    for (let i = 0; i < 8; i++) {
      const currentX = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
      const dx = 3 * (1 - t) * (1 - t) * x1 + 6 * (1 - t) * t * (x2 - x1) + 3 * t * t * (1 - x2);
      if (Math.abs(dx) < 1e-6) break;
      t -= (currentX - x) / dx;
    }

    t = Math.max(0, Math.min(1, t));
    return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  };
}

export const editorialEasing = createCubicBezier(0.76, 0, 0.24, 1);

/**
 * Resolves the exact document target Y coordinate for any section target.
 */
export function getSectionTargetY(target: string | number | HTMLElement): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0;
  if (typeof target === 'number') return Math.max(0, target);

  let targetEl: HTMLElement | null = null;
  let id = '';

  if (typeof target === 'string') {
    id = target.startsWith('#') ? target.slice(1) : target;
    try {
      targetEl = document.getElementById(id) || document.querySelector<HTMLElement>(target);
    } catch {
      targetEl = null;
    }
  } else if (target instanceof HTMLElement) {
    targetEl = target;
    id = target.id;
  }

  // Section 0 (HERO / WHO) — Always exact top of document (0px)
  if (id === 'intro' || id === 'who' || (targetEl && (targetEl.id === 'intro' || targetEl.id === 'who'))) {
    return 0;
  }

  const isDesktop = window.innerWidth >= 1024;
  const currentScrollY = window.scrollY;

  // Horizontal track children (WHAT / FOR / METHOD / POSITION) on Desktop
  if (targetEl && isDesktop) {
    const trackEl = targetEl.closest<HTMLElement>('section[data-horizontal-track]');
    if (trackEl) {
      const trackRect = trackEl.getBoundingClientRect();
      const trackAbsoluteTop = trackRect.top + currentScrollY;
      const offsetLeftInRunway = targetEl.offsetLeft;
      return Math.round(trackAbsoluteTop + offsetLeftInRunway);
    }
  }

  // Normal vertical section positioning (Contact or mobile layouts)
  if (targetEl) {
    const rect = targetEl.getBoundingClientRect();
    return Math.round(rect.top + currentScrollY);
  }

  return 0;
}

/**
 * Finds the active section index based on current scroll position.
 */
export function getActiveSectionIndex(currentScrollY: number): number {
  if (typeof window === 'undefined') return 0;
  if (currentScrollY <= 60) return 0;

  const targets = SECTION_IDS.map((id) => getSectionTargetY(id));

  let closestIndex = 0;
  let minDistance = Infinity;

  for (let i = 0; i < targets.length; i++) {
    const dist = Math.abs(currentScrollY - targets[i]);
    if (dist < minDistance) {
      minDistance = dist;
      closestIndex = i;
    }
  }

  return closestIndex;
}

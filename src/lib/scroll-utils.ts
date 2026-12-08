/**
 * Shared desktop wheel normalization and document scroll-lock utilities
 * used by SmoothScrollProvider and section-level scroll controllers.
 */

/** Normalizes DOM WheelEvent deltaY across pixel, line, and page modes. */
export function normalizeWheelDeltaY(e: WheelEvent, multiplier = 1): number {
  let delta = e.deltaY;
  if (e.deltaMode === 1) {
    delta *= 18;
  } else if (e.deltaMode === 2 && typeof window !== 'undefined') {
    delta *= window.innerHeight * 0.85;
  }
  return delta * multiplier;
}

/** Returns true when intro handoff or an overlay drawer locks root scrolling. */
export function isDocumentScrollLocked(): boolean {
  if (typeof document === 'undefined') return false;
  return (
    document.documentElement.dataset.scrollLocked === 'true' ||
    document.documentElement.style.overflow === 'hidden' ||
    document.body.style.overflow === 'hidden'
  );
}

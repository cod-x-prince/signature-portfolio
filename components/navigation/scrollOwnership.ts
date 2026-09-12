/**
 * Central Authoritative Scroll Ownership System
 * Ensures only ONE system owns scroll interaction at any moment.
 *
 * Priority:
 * 1. SHOWREEL (Signature Loader / Video Intro) — Exclusive control
 * 2. SECTION_NAV (Discrete Section Navigation) — Active after Showreel releases
 * 3. INTERACTIVE_DRAG — Temporarily suppresses navigation while an interactive element (e.g. Sticky Note) is actively being dragged
 */

export type ScrollOwner = 'SHOWREEL' | 'SECTION_NAV';

// Default initial state: On homepage root ('/'), Showreel starts as initial owner; on subpages, SECTION_NAV is active
let currentOwner: ScrollOwner =
  typeof window !== 'undefined' && window.location.pathname !== '/' ? 'SECTION_NAV' : 'SHOWREEL';

let interactiveDragActive = false;

const ownerListeners = new Set<(owner: ScrollOwner) => void>();

/**
 * Synchronously get the active scroll authority.
 */
export function getScrollOwner(): ScrollOwner {
  return currentOwner;
}

/**
 * Atomically set the active scroll authority and notify listeners.
 */
export function setScrollOwner(owner: ScrollOwner): void {
  if (currentOwner === owner) return;
  currentOwner = owner;

  // Notify in-memory subscribers synchronously
  ownerListeners.forEach((listener) => {
    try {
      listener(owner);
    } catch {
      // Protect notification loop
    }
  });

  // Dispatch global DOM event for decoupled components
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('parmbeer-scroll-owner-change', {
        detail: { owner },
      })
    );
  }
}

/**
 * Check if an interactive drag is currently active.
 */
export function isInteractiveDragActive(): boolean {
  return interactiveDragActive;
}

/**
 * Set interactive drag state (e.g. during Sticky Note dragging).
 */
export function setInteractiveDragActive(active: boolean): void {
  interactiveDragActive = active;
}

/**
 * Subscribe to scroll ownership changes.
 */
export function onScrollOwnerChange(callback: (owner: ScrollOwner) => void): () => void {
  ownerListeners.add(callback);
  return () => {
    ownerListeners.delete(callback);
  };
}

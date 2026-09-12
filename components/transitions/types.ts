/**
 * Discrete Scroll-Threshold Section Navigation Types
 */

export type NavigationPhase = 'REST' | 'BUILDING_INTENT' | 'COMMITTED' | 'SETTLING';

export type NavigationDirection = 'UP' | 'DOWN';

export interface SectionNavigationState {
  phase: NavigationPhase;
  direction: NavigationDirection | null;
  intentDistance: number;
  commitThreshold: number;
  normalizedVelocity: number;
  smoothedVelocity: number;
  currentSectionIndex: number;
  targetSectionIndex: number | null;
  transitionId: number;
}

export interface SectionNavigationContextValue extends SectionNavigationState {
  navigateToSection: (index: number, direction?: NavigationDirection) => void;
  triggerCommit: (direction: NavigationDirection) => void;
  cancelIntent: () => void;
}

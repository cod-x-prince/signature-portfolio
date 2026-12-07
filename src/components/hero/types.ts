/**
 * Geometry and narrative constants for the "YOU × ME Intersection" Hero.
 */

export const YOU_STRENGTHS = [
  'IDEAS',
  'VISION',
  'EXPERTISE',
  'AMBITION',
] as const;

export const ME_CONTRIBUTIONS = [
  'STORYTELLING',
  'STRATEGY',
  'VISUAL DIRECTION',
  'EXECUTION',
] as const;

export const INTERSECTION_OUTCOMES = [
  'VISIBILITY',
  'TRUST',
  'SALES',
] as const;

export type AnimationPhase = 'idle' | 'forward' | 'resetting' | 'reduced';

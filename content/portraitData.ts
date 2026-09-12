/**
 * Shared portrait data — single source of truth for the Editorial Printer
 * and PortraitCycle systems.
 *
 * Deterministic sequence: p1 → p2 → p3 → ... → p10 → p1
 */

export const PORTRAIT_LIST = [
  '/assets/delivery/p1.webp',
  '/assets/delivery/p2.webp',
  '/assets/delivery/p3.webp',
  '/assets/delivery/p4.webp',
  '/assets/delivery/p5.webp',
  '/assets/delivery/p6.webp',
  '/assets/delivery/p7.webp',
  '/assets/delivery/p8.webp',
  '/assets/delivery/p9.webp',
  '/assets/delivery/p10.webp',
];

export const PORTRAIT_COUNT = PORTRAIT_LIST.length;

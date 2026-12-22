/**
 * PARMBEER V2 — Media Configuration
 * Configurable media endpoints with fallback handling.
 */

export interface MediaConfig {
  videoUrl: string;
  posterUrl: string;
  videoSrc?: string;
  posterSrc?: string;
  title: string;
  subtitle: string;
  summary: string;
}

export const defaultMediaConfig: MediaConfig = {
  videoUrl: '/showreel.mp4',
  // Dedicated showreel poster at public/showreel-poster.webp (recommended 1920x1080)
  posterUrl: '/showreel-poster.webp',
  videoSrc: '/showreel.mp4',
  posterSrc: '/showreel-poster.webp',
  title: 'Founder Content Showreel',
  subtitle: 'Selected Strategic & Editorial Work',
  summary: 'A curated demonstration of clarity, tone, and visual positioning.',
};

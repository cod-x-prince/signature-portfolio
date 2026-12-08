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
  posterUrl: '/v-poster.jpg',
  videoSrc: '/showreel.mp4',
  posterSrc: '/v-poster.jpg',
  title: 'Founder Content Showreel',
  subtitle: 'Selected Strategic & Editorial Work',
  summary: 'A curated demonstration of clarity, tone, and visual positioning.',
};

/**
 * PARMBEER V2 — Intro State Machine Specification
 * Explicit, typed, guarded state transitions for opening cinematic experience.
 */

export type IntroState =
  | 'INITIALIZING'
  | 'SIGNATURE_DRAWING'
  | 'WAITING_FOR_MEDIA'
  | 'READY_TO_ENTER'
  | 'STARTING_PLAYBACK'
  | 'REVEALING_SHOWREEL'
  | 'SHOWREEL_PLAYING'
  | 'HANDOFF'
  | 'COMPLETE'
  | 'MEDIA_ERROR'
  | 'AUDIO_BLOCKED';

export type HandoffReason = 'ended' | 'skipped' | 'reduced_motion_bypass';

export interface IntroStateMachineConfig {
  /** Maximum time (ms) to wait for media before permitting entry fallback */
  maxWaitTimeoutMs: number;
  /** Pause (ms) between signature completion and showing tap prompt */
  settleDelayMs: number;
  /** Duration (seconds) of the upward curtain reveal */
  curtainDurationSec: number;
  /** Duration (seconds) of the signature centerline draw */
  signatureDurationSec: number;
}

export const EASE_SHUTTER = [0.76, 0, 0.24, 1] as const;

export const defaultIntroConfig: IntroStateMachineConfig = {
  maxWaitTimeoutMs: 3500,
  settleDelayMs: 200,
  curtainDurationSec: 1.2,
  signatureDurationSec: 1.6,
};

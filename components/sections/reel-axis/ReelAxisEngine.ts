/**
 * ReelAxisEngine.ts
 *
 * Centralized 60FPS direct-DOM requestAnimationFrame engine for the Reel Axis System.
 * Manages continuous TextLoop horizontal ribbon motion and smooth deceleration on hover.
 *
 * Visual Calibration:
 * - Extremely calm continuous drift velocity (~3.4–4.8 px/s)
 * - Calibrated contrast hierarchy: Active Focus (1.00), Idle Archive (0.58), Dimmed Distant (0.28)
 * - Rhythmic staggered phase offsets so repeating units do not align into duplicate columns
 * - Direct DOM transform/opacity updates with zero React re-renders
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export interface AxisElements {
  root: HTMLDivElement;
  track: HTMLDivElement;
}

export interface AxisState {
  /** Current opacity (lerped) */
  currentOpacity: number;
  /** Target opacity */
  targetOpacity: number;
  /** Whether axis is currently active (hovered) */
  isActive: boolean;
  /** Current horizontal offset in px */
  offset: number;
  /** Measured width of one repeating unit in px */
  unitWidth: number;
  /** Cruising velocity in px/sec (signed) */
  baseVelocity: number;
  /** Current velocity in px/sec (lerps to 0 when active) */
  currentVelocity: number;
  /** Direction: 1 (right) or -1 (left) */
  direction: number;
}

export type EnginePhase = 'idle' | 'running' | 'stopped';

// ─── Constants ───────────────────────────────────────────────────────────────

const OPACITY_LERP = 0.08;
const VELOCITY_DECEL_LERP = 0.08;
const VELOCITY_ACCEL_LERP = 0.035;

const IDLE_OPACITY = 0.58; // Medium grey, crisp & readable
const ACTIVE_OPACITY = 1.00; // Strongest near-white focus
const DIMMED_OPACITY = 0.28; // Quiet grey when another project is active
const EPSILON = 0.0005;

// ─── Engine Class ────────────────────────────────────────────────────────────

export class ReelAxisEngine {
  private axes: Map<number, AxisState> = new Map();
  private elements: Map<number, AxisElements> = new Map();
  private rafId: number | null = null;
  private phase: EnginePhase = 'idle';
  private lastTimestamp: number = 0;
  private activeIndex: number | null = null;
  private totalAxes: number = 0;

  // ─── Public API ──────────────────────────────────────────────────────────

  registerAxis(index: number, elements: AxisElements): void {
    this.elements.set(index, elements);

    // Alternate directions with very slow, meditative speeds (3.4–4.8 px/s)
    const isEven = index % 2 === 0;
    const direction = isEven ? 1 : -1;
    const speed = 3.4 + (index % 3) * 0.7; // 3.4, 4.1, 4.8 px/s
    const baseVelocity = direction * speed;

    // Stagger initial phase offsets rhythmically across rows
    const staggeredOffset = (index * 240) % 900;

    this.axes.set(index, {
      currentOpacity: IDLE_OPACITY,
      targetOpacity: IDLE_OPACITY,
      isActive: false,
      offset: staggeredOffset,
      unitWidth: 720, // Default fallback until measured
      baseVelocity,
      currentVelocity: baseVelocity,
      direction,
    });
  }

  unregisterAxis(index: number): void {
    this.axes.delete(index);
    this.elements.delete(index);
  }

  setUnitWidth(index: number, width: number): void {
    const state = this.axes.get(index);
    if (state && width > 50) {
      state.unitWidth = width;
    }
  }

  setTotalAxes(count: number): void {
    this.totalAxes = count;
  }

  activateAxis(index: number): void {
    this.activeIndex = index;

    this.axes.forEach((state, i) => {
      if (i === index) {
        state.targetOpacity = ACTIVE_OPACITY;
        state.isActive = true;
      } else {
        state.targetOpacity = DIMMED_OPACITY;
        state.isActive = false;
      }
    });
  }

  deactivateAll(): void {
    this.activeIndex = null;

    this.axes.forEach((state) => {
      state.targetOpacity = IDLE_OPACITY;
      state.isActive = false;
    });
  }

  start(): void {
    if (this.phase === 'running') return;
    this.phase = 'running';
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  stop(): void {
    this.phase = 'stopped';
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  getActiveIndex(): number | null {
    return this.activeIndex;
  }

  // ─── Internal 60fps Loop ──────────────────────────────────────────────────

  private loop = (timestamp: number): void => {
    if (this.phase !== 'running') return;

    const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.1);
    this.lastTimestamp = timestamp;

    this.axes.forEach((state, index) => {
      const elements = this.elements.get(index);
      if (!elements) return;

      // 1. Velocity Deceleration on Hover / Acceleration on Release
      const targetVelocity = state.isActive ? 0 : state.baseVelocity;
      const lerpFactor = state.isActive ? VELOCITY_DECEL_LERP : VELOCITY_ACCEL_LERP;
      state.currentVelocity += (targetVelocity - state.currentVelocity) * lerpFactor;

      // 2. Continuous Offset Accumulation & Modulo Wrapping
      state.offset += state.currentVelocity * dt;
      if (state.unitWidth > 0) {
        state.offset = ((state.offset % state.unitWidth) + state.unitWidth) % state.unitWidth;
      }

      // 3. Lerp Opacity
      state.currentOpacity += (state.targetOpacity - state.currentOpacity) * OPACITY_LERP;
      if (Math.abs(state.currentOpacity - state.targetOpacity) < EPSILON) {
        state.currentOpacity = state.targetOpacity;
      }

      // 4. Apply Direct DOM Transform & Opacity
      this.applyToDOM(state, elements);
    });

    this.rafId = requestAnimationFrame(this.loop);
  };

  private applyToDOM(state: AxisState, elements: AxisElements): void {
    const { root, track } = elements;

    root.style.opacity = state.currentOpacity.toFixed(3);
    track.style.transform = `translate3d(-${state.offset.toFixed(2)}px, 0, 0)`;
  }

  // ─── Cleanup ─────────────────────────────────────────────────────────────

  destroy(): void {
    this.stop();
    this.axes.clear();
    this.elements.clear();
  }
}

export default ReelAxisEngine;

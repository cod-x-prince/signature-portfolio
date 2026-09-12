/**
 * Section 04 METHOD — State Controller & Sub-Section Interceptor
 * 
 * Manages 4-state sequential transitions, momentum drain, generation token locking,
 * and boundary handoff delegation with SectionTransitionProvider.
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { METHOD_STEPS } from '@/content/methodData';
import type { SubSectionInterceptor, MethodNavigationDirection } from './types';

// Global sub-section interceptor registry
type InterceptorCallback = (direction: 'DOWN' | 'UP') => Promise<boolean> | boolean;

interface GlobalMethodRegistry {
  interceptor: SubSectionInterceptor | null;
  listener: ((step: number, dir: 1 | -1) => void) | null;
}

const methodRegistry: GlobalMethodRegistry = {
  interceptor: null,
  listener: null,
};

export function registerSubSectionInterceptor(interceptor: SubSectionInterceptor) {
  methodRegistry.interceptor = interceptor;
  return () => {
    if (methodRegistry.interceptor === interceptor) {
      methodRegistry.interceptor = null;
    }
  };
}

export function getSubSectionInterceptor(sectionId: string): SubSectionInterceptor | null {
  if (sectionId === 'method') {
    return methodRegistry.interceptor;
  }
  return null;
}

export interface TransitionResult {
  success: boolean;
  reason?: 'LOCKED' | 'COOLDOWN' | 'BOUNDARY_EXIT' | 'STALE_TOKEN';
  activeStep?: number;
  direction?: number;
  generation?: number;
  exitTo?: 'SECTION_05_POSITION' | 'SECTION_03_FOR';
}

export class MethodStateMachine {
  public totalSteps: number;
  public cooldownMs: number;
  public activeStep: number;
  public direction: 1 | -1;
  public isLocked: boolean;
  public transitionGeneration: number;
  public lastTransitionTime: number;
  private onChangeCallbacks: Set<(step: number, dir: 1 | -1) => void>;

  constructor(totalSteps: number = 4, cooldownMs: number = 120) {
    this.totalSteps = totalSteps;
    this.cooldownMs = cooldownMs;
    this.activeStep = 0;
    this.direction = 1;
    this.isLocked = false;
    this.transitionGeneration = 0;
    this.lastTransitionTime = 0;
    this.onChangeCallbacks = new Set();
  }

  public subscribe(cb: (step: number, dir: 1 | -1) => void) {
    this.onChangeCallbacks.add(cb);
    return () => {
      this.onChangeCallbacks.delete(cb);
    };
  }

  private notify() {
    this.onChangeCallbacks.forEach((cb) => cb(this.activeStep, this.direction));
  }

  public canConsumeIntent(direction: MethodNavigationDirection): boolean {
    const isDown = direction === 'DOWN' || direction === 'next' || direction === 1;
    const isUp = direction === 'UP' || direction === 'prev' || direction === -1;

    if (isDown) {
      return this.activeStep < this.totalSteps - 1;
    }
    if (isUp) {
      return this.activeStep > 0;
    }
    return false;
  }

  public async handleIntent(
    direction: MethodNavigationDirection,
    durationMs: number = 280
  ): Promise<TransitionResult> {
    const now = Date.now();
    const isDown = direction === 'DOWN' || direction === 'next' || direction === 1;
    const isUp = direction === 'UP' || direction === 'prev' || direction === -1;

    if (this.isLocked) {
      return { success: false, reason: 'LOCKED' };
    }

    if (now - this.lastTransitionTime < this.cooldownMs) {
      return { success: false, reason: 'COOLDOWN' };
    }

    if (!this.canConsumeIntent(direction)) {
      return {
        success: false,
        reason: 'BOUNDARY_EXIT',
        exitTo: isDown ? 'SECTION_05_POSITION' : 'SECTION_03_FOR',
      };
    }

    this.isLocked = true;
    const currentGen = ++this.transitionGeneration;
    this.direction = isDown ? 1 : -1;
    const targetStep = isDown ? this.activeStep + 1 : this.activeStep - 1;

    this.activeStep = targetStep;
    this.notify();

    await new Promise((resolve) => setTimeout(resolve, durationMs));

    if (this.transitionGeneration !== currentGen) {
      return { success: false, reason: 'STALE_TOKEN' };
    }

    this.isLocked = false;
    this.lastTransitionTime = Date.now();

    return {
      success: true,
      activeStep: this.activeStep,
      direction: this.direction,
      generation: currentGen,
    };
  }

  public setStep(targetStep: number): void {
    if (targetStep >= 0 && targetStep < this.totalSteps && targetStep !== this.activeStep) {
      this.direction = targetStep > this.activeStep ? 1 : -1;
      this.activeStep = targetStep;
      this.transitionGeneration++;
      this.isLocked = false;
      this.lastTransitionTime = Date.now();
      this.notify();
    }
  }
}

/**
 * React hook to bind a component to Method state
 */
export function useMethodState(initialStep: number = 0) {
  const [activeStep, setActiveStep] = useState<number>(initialStep);
  const [direction, setDirection] = useState<1 | -1>(1);
  const isLockedRef = useRef<boolean>(false);
  const transitionGenerationRef = useRef<number>(0);
  const lastTransitionTimeRef = useRef<number>(0);
  const totalSteps = METHOD_STEPS.length;
  const cooldownMs = 120;

  const canConsumeIntent = useCallback(
    (dir: MethodNavigationDirection) => {
      const isDown = dir === 'DOWN' || dir === 'next' || dir === 1;
      const isUp = dir === 'UP' || dir === 'prev' || dir === -1;

      if (isDown) return activeStep < totalSteps - 1;
      if (isUp) return activeStep > 0;
      return false;
    },
    [activeStep, totalSteps]
  );

  const handleIntent = useCallback(
    async (dir: MethodNavigationDirection, durationMs: number = 280): Promise<boolean> => {
      const now = Date.now();
      const isDown = dir === 'DOWN' || dir === 'next' || dir === 1;
      const isUp = dir === 'UP' || dir === 'prev' || dir === -1;

      if (isLockedRef.current) return false;
      if (now - lastTransitionTimeRef.current < cooldownMs) return false;

      if (!canConsumeIntent(dir)) return false;

      isLockedRef.current = true;
      const currentGen = ++transitionGenerationRef.current;
      const newDir: 1 | -1 = isDown ? 1 : -1;
      const targetStep = isDown ? activeStep + 1 : activeStep - 1;

      setDirection(newDir);
      setActiveStep(targetStep);

      await new Promise((resolve) => setTimeout(resolve, durationMs));

      if (transitionGenerationRef.current === currentGen) {
        isLockedRef.current = false;
        lastTransitionTimeRef.current = Date.now();
      }

      return true;
    },
    [activeStep, canConsumeIntent]
  );

  const setStep = useCallback(
    (targetStep: number) => {
      if (targetStep >= 0 && targetStep < totalSteps && targetStep !== activeStep) {
        setDirection(targetStep > activeStep ? 1 : -1);
        setActiveStep(targetStep);
        transitionGenerationRef.current++;
        isLockedRef.current = false;
        lastTransitionTimeRef.current = Date.now();
      }
    },
    [activeStep, totalSteps]
  );

  // Register as active sub-section interceptor
  useEffect(() => {
    const interceptor: SubSectionInterceptor = {
      sectionId: 'method',
      canConsumeIntent: (dir) => canConsumeIntent(dir),
      handleIntent: async (dir) => {
        await handleIntent(dir);
      },
      getCurrentStepIndex: () => activeStep,
      getTotalSteps: () => totalSteps,
    };

    const unregister = registerSubSectionInterceptor(interceptor);
    return unregister;
  }, [activeStep, canConsumeIntent, handleIntent, totalSteps]);

  return {
    activeStep,
    direction,
    isLocked: isLockedRef.current,
    canConsumeIntent,
    handleIntent,
    setStep,
    totalSteps,
  };
}

export default MethodStateMachine;

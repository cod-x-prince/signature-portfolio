import type { MethodStep, MethodMediaConfig } from '@/content/methodData';

export type { MethodStep, MethodMediaConfig };

export type MethodNavigationDirection = 'next' | 'prev' | 'DOWN' | 'UP' | 1 | -1;

export interface MethodState {
  activeStep: number; // 0, 1, 2, 3
  direction: 1 | -1;  // 1 = down/forward, -1 = up/backward
  isLocked: boolean;
  transitionGeneration: number;
}

export interface SubSectionInterceptor {
  sectionId: 'method';
  canConsumeIntent: (direction: 'next' | 'prev' | 'DOWN' | 'UP') => boolean;
  handleIntent: (direction: 'next' | 'prev' | 'DOWN' | 'UP') => Promise<void> | void;
  getCurrentStepIndex: () => number;
  getTotalSteps: () => number;
}

export interface MethodMediaSystemProps {
  activeStep: number;
  direction: 1 | -1;
  steps?: MethodStep[];
  className?: string;
}

export interface MethodProgressSpineProps {
  activeStep: number;
  direction: 1 | -1;
  steps?: MethodStep[];
  onSelectStep?: (index: number) => void;
  className?: string;
}

export interface MethodInformationSystemProps {
  activeStep: number;
  direction: 1 | -1;
  steps?: MethodStep[];
  className?: string;
}

export interface MethodSectionProps {
  id?: string;
  className?: string;
}

'use client';

import type { ReactNode } from 'react';
import type { HorizontalSectionTone } from '@/content/horizontalNarrative';
import { PixelGrid } from './PixelGrid';

export interface ScrollPanelProps {
  index: number;
  revealed: boolean;
  tone: HorizontalSectionTone;
  eyebrow: string;
  children: ReactNode;
}

export function ScrollPanel({ index, revealed, tone, eyebrow, children }: ScrollPanelProps) {
  return (
    <section className={`hz-panel hz-panel--${tone}`} data-index={index} aria-label={eyebrow}>
      <div className={`hz-panel__content ${revealed ? 'hz-panel__content--revealed' : ''}`}>
        {children}
      </div>
      <PixelGrid revealed={revealed} tone={tone} />
    </section>
  );
}

export default ScrollPanel;

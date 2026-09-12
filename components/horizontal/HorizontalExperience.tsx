'use client';

import Link from 'next/link';
import { horizontalNarrative } from '@/content/horizontalNarrative';
import { useHorizontalScroll } from './useHorizontalScroll';
import { HorizontalTrack } from './HorizontalTrack';
import { ScrollPanel } from './ScrollPanel';
import './horizontal-scroll.css';

export function HorizontalExperience() {
  const { viewportRef, trackRef, activeIndex, isRevealed, progress, goNext, goPrev } =
    useHorizontalScroll({ panelCount: horizontalNarrative.length });

  return (
    <HorizontalTrack
      viewportRef={viewportRef}
      trackRef={trackRef}
      activeIndex={activeIndex}
      panelCount={horizontalNarrative.length}
      progress={progress}
      onPrev={goPrev}
      onNext={goNext}
    >
      {horizontalNarrative.map((section, index) => (
        <ScrollPanel
          key={section.id}
          index={index}
          tone={section.tone}
          eyebrow={section.eyebrow}
          revealed={isRevealed(index)}
        >
          <p className="hz-panel__eyebrow">{section.eyebrow}</p>
          <h2 className="hz-panel__title">{section.title}</h2>
          <p className="hz-panel__body">{section.body}</p>
          {section.cta ? (
            section.cta.href.startsWith('http') || section.cta.href.startsWith('mailto:') ? (
              <a
                className="hz-panel__cta"
                href={section.cta.href}
                target={section.cta.href.startsWith('http') ? '_blank' : undefined}
                rel={section.cta.href.startsWith('http') ? 'noopener noreferrer' : undefined}
              >
                {section.cta.label}
              </a>
            ) : (
              <Link className="hz-panel__cta" href={section.cta.href}>
                {section.cta.label}
              </Link>
            )
          ) : null}
        </ScrollPanel>
      ))}
    </HorizontalTrack>
  );
}

export default HorizontalExperience;

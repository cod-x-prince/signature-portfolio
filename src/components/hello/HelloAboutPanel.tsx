"use client";

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { founderProfile, siteConfig, type FounderExperience, type FounderService } from '@/content/site';
import { EASE_SHUTTER } from '@/lib/intro-state';
import { LiquidEditorialCta } from '@/components/shared/LiquidEditorialCta';
import { EmailCopyLink } from '@/components/shared/EmailCopyLink';
import { MultilingualGreetingWipe } from './MultilingualGreetingWipe';

interface IntroPhraseEffect {
  phrase: string;
  effect: 'highlight' | 'underline';
  order: number;
  highlightColor?: string;
}

const INTRO_PHRASE_EFFECTS: readonly IntroPhraseEffect[] = [
  { phrase: 'Bangalore', effect: 'underline', order: 0 },
  { phrase: '1.5+ years', effect: 'highlight', order: 1, highlightColor: 'rgba(255, 196, 112, 0.38)' },
  { phrase: "I treat it like it's my own project", effect: 'highlight', order: 2, highlightColor: 'rgba(167, 219, 184, 0.42)' },
  { phrase: "You've got a business to run", effect: 'highlight', order: 3, highlightColor: 'rgba(162, 206, 245, 0.42)' },
  { phrase: 'so I take the post-production off your plate', effect: 'underline', order: 4 },
  { phrase: 'I can help with scripting too', effect: 'highlight', order: 5, highlightColor: 'rgba(211, 186, 245, 0.40)' },
  { phrase: "I'm reliable", effect: 'highlight', order: 6, highlightColor: 'rgba(248, 178, 172, 0.40)' },
  { phrase: "If something is going to be late, you'll hear it from me first.", effect: 'underline', order: 7 },
];

const INTRO_PHRASE_REGEX = new RegExp(
  `(${INTRO_PHRASE_EFFECTS.map((item) => item.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
  'g'
);

const INTRO_PHRASE_MAP = new Map<string, IntroPhraseEffect>(
  INTRO_PHRASE_EFFECTS.map((item) => [item.phrase, item])
);

const IntroAnnotatedParagraph: React.FC<{
  text: string;
  isHighlighted: boolean;
  shouldReduceMotion: boolean;
}> = ({ text, isHighlighted, shouldReduceMotion }) => {
  const parts = text.split(INTRO_PHRASE_REGEX);

  return (
    <p>
      {parts.map((part, idx) => {
        const match = INTRO_PHRASE_MAP.get(part);
        if (!match) {
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        }

        const delayMs = shouldReduceMotion ? 0 : 120 + match.order * 65;
        const durationMs = shouldReduceMotion || !isHighlighted ? 0 : 450;

        if (match.effect === 'highlight') {
          const bg = match.highlightColor ?? 'rgba(21, 21, 21, 0.09)';

          return (
            <span
              key={idx}
              style={{
                display: 'inline',
                padding: '1px 4px',
                borderRadius: '3px',
                boxDecorationBreak: 'clone',
                WebkitBoxDecorationBreak: 'clone',
                backgroundImage: `linear-gradient(${bg}, ${bg})`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: '0 0',
                backgroundSize: isHighlighted ? '100% 100%' : '0% 100%',
                color: '#151515',
                fontWeight: 500,
                transitionProperty: 'background-size',
                transitionDuration: `${durationMs}ms`,
                transitionTimingFunction: 'cubic-bezier(0.76, 0, 0.24, 1)',
                transitionDelay: isHighlighted ? `${delayMs}ms` : '0ms',
              }}
            >
              {part}
            </span>
          );
        }

        return (
          <span
            key={idx}
            style={{
              display: 'inline',
              paddingBottom: '2px',
              backgroundImage: 'linear-gradient(currentColor, currentColor)',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: '0 100%',
              backgroundSize: isHighlighted ? '100% 1.5px' : '0% 1.5px',
              fontWeight: 500,
              transitionProperty: 'background-size',
              transitionDuration: `${durationMs}ms`,
              transitionTimingFunction: 'cubic-bezier(0.76, 0, 0.24, 1)',
              transitionDelay: isHighlighted ? `${delayMs}ms` : '0ms',
            }}
          >
            {part}
          </span>
        );
      })}
    </p>
  );
};

interface HighlightedSectionHeadingProps {
  id: string;
  label: string;
  isHighlighted: boolean;
  shouldReduceMotion: boolean;
  order?: number;
  className?: string;
}

const HighlightedSectionHeading: React.FC<HighlightedSectionHeadingProps> = ({
  id,
  label,
  isHighlighted,
  shouldReduceMotion,
  order = 0,
  className = 'mb-2.5',
}) => {
  // Starts 500ms after shutter settles fully open, staggered per heading
  const delaySec = shouldReduceMotion ? 0 : 0.5 + order * 0.14;
  const durationSec = shouldReduceMotion || !isHighlighted ? 0 : 0.68;

  return (
    <h2
      id={id}
      className={`font-mono text-[11.5px] xl:text-[12.5px] tracking-[0.12em] uppercase font-normal ${className}`}
    >
      <span className="relative inline-block overflow-hidden px-1.5 py-0.5 -mx-1.5">
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ scaleX: isHighlighted ? 1 : 0 }}
          transition={{
            duration: durationSec,
            delay: isHighlighted ? delaySec : 0,
            ease: EASE_SHUTTER,
          }}
          className="absolute inset-0 bg-text-charcoal origin-left pointer-events-none"
        />
        <motion.span
          initial={false}
          animate={{ color: isHighlighted ? '#F1EEE7' : 'rgba(21, 21, 21, 0.7)' }}
          transition={{
            duration: shouldReduceMotion || !isHighlighted ? 0 : 0.38,
            delay: isHighlighted ? delaySec + 0.1 : 0,
            ease: 'easeOut',
          }}
          className="relative z-10"
        >
          {label}
        </motion.span>
      </span>
    </h2>
  );
};

function resolveContactHref(id: 'book' | 'whatsapp' | 'email' | 'instagram'): string {
  switch (id) {
    case 'book':
      return siteConfig.bookingUrl;
    case 'whatsapp':
      return siteConfig.whatsappUrl;
    case 'email':
      return `mailto:${siteConfig.contactEmail}`;
    case 'instagram':
      return siteConfig.instagramUrl;
  }
}

const AboutContactLinks: React.FC<{ isOpen: boolean; className?: string }> = ({
  isOpen,
  className = '',
}) => {
  const primary = founderProfile.contactLinks.find((item) => item.isPrimary);
  const secondary = founderProfile.contactLinks.filter((item) => !item.isPrimary);

  return (
    <div className={`flex flex-col items-start gap-4 ${className}`}>
      {primary && (
        <LiquidEditorialCta
          label={primary.label}
          href={resolveContactHref(primary.id)}
          surface="light"
          tabIndex={isOpen ? 0 : -1}
        />
      )}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        {secondary.map((item) => {
          if (item.id === 'email') {
            return (
              <EmailCopyLink
                key={item.id}
                label={item.label}
                tabIndex={isOpen ? 0 : -1}
                className="font-mono text-[12.5px] xl:text-[13px] tracking-[0.03em] text-text-charcoal/85 hover:text-text-charcoal underline decoration-text-charcoal/35 hover:decoration-text-charcoal underline-offset-[5px] py-1 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-text-charcoal focus-visible:outline-offset-[3px] rounded-sm"
              />
            );
          }
          const href = resolveContactHref(item.id);
          return (
            <a
              key={item.id}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={isOpen ? 0 : -1}
              className="font-mono text-[12.5px] xl:text-[13px] tracking-[0.03em] text-text-charcoal/85 hover:text-text-charcoal underline decoration-text-charcoal/35 hover:decoration-text-charcoal underline-offset-[5px] py-1 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-text-charcoal focus-visible:outline-offset-[3px] rounded-sm"
            >
              {item.label}
            </a>
          );
        })}
      </div>
    </div>
  );
};

const AboutTableRows: React.FC<{
  rows: readonly (FounderService | FounderExperience)[];
  splitFeatured?: boolean;
}> = ({ rows, splitFeatured = false }) => {
  const featured = splitFeatured ? rows.filter((r) => 'isFeatured' in r && r.isFeatured) : [];
  const secondary = splitFeatured ? rows.filter((r) => !('isFeatured' in r && r.isFeatured)) : rows;

  const renderRow = (row: FounderService | FounderExperience) => {
    const hasTag = Boolean(row.tag);
    return (
      <div
        key={row.name}
        className={`grid gap-y-1 py-2 xl:py-2.5 border-b border-line-light last:border-b-0 ${
          hasTag
            ? 'grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,165px)_minmax(0,1fr)_auto] xl:grid-cols-[minmax(0,195px)_minmax(0,1fr)_auto] gap-x-4 xl:gap-x-6'
            : 'grid-cols-1 sm:grid-cols-[minmax(0,190px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,220px)_minmax(0,1fr)] gap-x-4 xl:gap-x-6'
        }`}
      >
        <dt className="font-mono text-[12px] xl:text-[13px] 2xl:text-[13.5px] font-medium text-text-charcoal leading-[1.5]">
          {row.name}
        </dt>
        <dd
          className={`font-mono text-[12px] xl:text-[13px] 2xl:text-[13.5px] text-text-charcoal/70 leading-[1.5] m-0 ${
            hasTag ? 'col-span-full order-3 sm:col-auto sm:order-none' : ''
          }`}
        >
          {row.description}
        </dd>
        {hasTag && (
          <dd className="font-mono text-[11.5px] xl:text-[12.5px] 2xl:text-[13px] text-text-charcoal/70 leading-[1.5] text-right whitespace-nowrap m-0">
            {row.tag}
          </dd>
        )}
      </div>
    );
  };

  return (
    <dl className="m-0">
      {featured.length > 0 && <div className="mb-3">{featured.map(renderRow)}</div>}
      <div>{secondary.map(renderRow)}</div>
    </dl>
  );
};

interface HelloAboutPanelProps {
  isOpen: boolean;
  isStageSettledOpen: boolean;
  isContentVisible?: boolean;
  shouldReduceMotion: boolean;
  portraitFailed: boolean;
  onPortraitError: () => void;
}

/**
 * Panoramic 3-column About & Contact layout rendered inside the 70svh HELLO shutter.
 */
export const HelloAboutPanel: React.FC<HelloAboutPanelProps> = ({
  isOpen,
  isStageSettledOpen,
  isContentVisible = true,
  shouldReduceMotion,
  portraitFailed,
  onPortraitError,
}) => {
  const showPortraitImage = Boolean(founderProfile.portraitUrl) && !portraitFailed;
  const [isHighlighted, setIsHighlighted] = useState(false);

  // Trigger highlight when shutter settles fully open; keep highlighted while closing;
  // only reset once the shutter is completely closed (!isContentVisible).
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      if (isStageSettledOpen) {
        setIsHighlighted(true);
      } else if (!isContentVisible) {
        setIsHighlighted(false);
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [isStageSettledOpen, isContentVisible]);

  return (
    <article
      aria-labelledby="about-hero-heading"
      data-hello-card="true"
      className="w-[95vw] max-w-[1780px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-14 2xl:px-16 py-5 sm:py-6 xl:py-8 pb-10 lg:pb-6 xl:pb-8 min-h-full flex flex-col justify-between gap-5 xl:gap-6"
    >
      {/* Multilingual Greeting Header */}
      <header className="shrink-0 pb-3.5 xl:pb-4 border-b border-line-light">
        <h2
          id="about-hero-heading"
          aria-label={founderProfile.heroAriaLabel}
          className="w-full"
        >
          <span className="sr-only">{founderProfile.heroAriaLabel}</span>
          <MultilingualGreetingWipe
            greetings={founderProfile.greetings}
            isActive={isStageSettledOpen}
            shouldReduceMotion={shouldReduceMotion}
            variant="hero"
            itemsPerWipe={5}
            intervalMs={4800}
          />
        </h2>
      </header>

      {/* Panoramic 3-Column Stage: Bio/Portrait | Services/Experience | Connect */}
      <div className="w-full my-auto grid grid-cols-1 lg:grid-cols-[minmax(0,1.28fr)_minmax(0,1.16fr)_minmax(0,0.68fr)] gap-8 lg:gap-7 xl:gap-10 2xl:gap-12 items-start">
        <section
          aria-labelledby="about-who-heading"
          className="min-w-0 grid grid-cols-1 sm:grid-cols-[minmax(0,195px)_minmax(0,1fr)] lg:grid-cols-[minmax(0,170px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,220px)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,260px)_minmax(0,1fr)] gap-5 lg:gap-5 xl:gap-7 items-start"
        >
          <div className="relative aspect-[3/4] w-full max-w-[205px] sm:max-w-none bg-off-white-soft shrink-0">
            <span aria-hidden="true" className="pointer-events-none absolute -top-[7px] -left-[7px] w-[14px] h-[14px] border-t border-l border-text-charcoal" />
            <span aria-hidden="true" className="pointer-events-none absolute -top-[7px] -right-[7px] w-[14px] h-[14px] border-t border-r border-text-charcoal" />
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-[7px] -left-[7px] w-[14px] h-[14px] border-b border-l border-text-charcoal" />
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-[7px] -right-[7px] w-[14px] h-[14px] border-b border-r border-text-charcoal" />

            {showPortraitImage ? (
              <img
                src={founderProfile.portraitUrl}
                alt={founderProfile.portraitAlt}
                onError={onPortraitError}
                loading="eager"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover object-[50%_15%] block"
              />
            ) : (
              <div
                className="absolute inset-0 grid place-items-center font-mono text-[12px] tracking-[0.08em] text-text-charcoal/70"
                role="img"
                aria-label={founderProfile.portraitAlt}
              >
                {founderProfile.portraitFallbackLabel}
              </div>
            )}
          </div>

          <div className="min-w-0">
            <HighlightedSectionHeading
              id="about-who-heading"
              label={founderProfile.introLabel}
              isHighlighted={isHighlighted}
              shouldReduceMotion={shouldReduceMotion}
              order={0}
              className="mb-3"
            />

            <div className="font-sans text-[13.5px] xl:text-[14.5px] 2xl:text-[15.5px] leading-[1.52] text-text-charcoal max-w-[48ch] space-y-2 xl:space-y-2.5">
              {founderProfile.introParagraphs.map((paragraph) => (
                <IntroAnnotatedParagraph
                  key={paragraph}
                  text={paragraph}
                  isHighlighted={isHighlighted}
                  shouldReduceMotion={shouldReduceMotion}
                />
              ))}
            </div>
          </div>
        </section>

        <div className="min-w-0 lg:border-l lg:border-line-light lg:pl-7 xl:pl-9 2xl:pl-10 flex flex-col gap-5 xl:gap-6">
          <section aria-labelledby="about-services-heading">
            <HighlightedSectionHeading
              id="about-services-heading"
              label={founderProfile.servicesHeading}
              isHighlighted={isHighlighted}
              shouldReduceMotion={shouldReduceMotion}
              order={1}
              className="mb-2"
            />
            <AboutTableRows rows={founderProfile.services} />
          </section>

          <section
            aria-labelledby="about-experience-heading"
            className="pt-4 xl:pt-5 border-t border-line-light"
          >
            <HighlightedSectionHeading
              id="about-experience-heading"
              label={founderProfile.experienceHeading}
              isHighlighted={isHighlighted}
              shouldReduceMotion={shouldReduceMotion}
              order={2}
              className="mb-2"
            />
            <AboutTableRows rows={founderProfile.experience} splitFeatured />
          </section>
        </div>

        <section
          aria-labelledby="about-connect-heading"
          className="min-w-0 lg:border-l lg:border-line-light lg:pl-7 xl:pl-9 2xl:pl-10 pt-5 lg:pt-0 border-t lg:border-t-0 border-line-light flex flex-col justify-between"
        >
          <div>
            <HighlightedSectionHeading
              id="about-connect-heading"
              label={founderProfile.connectHeading}
              isHighlighted={isHighlighted}
              shouldReduceMotion={shouldReduceMotion}
              order={3}
              className="mb-3"
            />
            <p className="font-sans text-[13.5px] xl:text-[15px] 2xl:text-[16px] leading-[1.54] text-text-charcoal max-w-[34ch]">
              {founderProfile.connectCopy}
            </p>
            <AboutContactLinks isOpen={isOpen} className="mt-5 xl:mt-6" />
          </div>
        </section>
      </div>
    </article>
  );
};

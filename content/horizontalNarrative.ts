export type HorizontalSectionTone = 'charcoal' | 'off-white';

export interface HorizontalSection {
  id: string;
  beat: string;
  eyebrow: string;
  title: string;
  body: string;
  tone: HorizontalSectionTone;
  cta?: {
    label: string;
    href: string;
  };
}

export const horizontalNarrative: HorizontalSection[] = [
  {
    id: 'who',
    beat: '01',
    eyebrow: '01 WHO — PARMBEER SINGH',
    title: 'Clarity before Polish.',
    body: "I help founders and operators translate complex thinking into high-retention content systems people actually trust.",
    tone: 'off-white',
  },
  {
    id: 'what',
    beat: '02',
    eyebrow: '02 WHAT — EDITORIAL WORK',
    title: 'Proof with a Point of View.',
    body: 'Selected strategic video assets, motion essays, and founder showreels engineered for maximum comprehension.',
    tone: 'charcoal',
    cta: {
      label: 'View Full Archive',
      href: '/work',
    },
  },
  {
    id: 'for',
    beat: '03',
    eyebrow: '03 FOR — FOUNDERS & OPERATORS',
    title: 'Built for High-Caliber Thinking.',
    body: 'For founders who have something worth saying. Not the loudest voice in the feed, but the clearest one.',
    tone: 'off-white',
  },
  {
    id: 'method',
    beat: '04',
    eyebrow: '04 METHOD — THE 4R FRAMEWORK',
    title: 'Reveal. Refine. Represent. Repeat.',
    body: 'A structured editorial lifecycle that turns raw founder insights into an effortless, repeatable publishing rhythm.',
    tone: 'charcoal',
    cta: {
      label: 'Explore Method',
      href: '/method',
    },
  },
  {
    id: 'position',
    beat: '05',
    eyebrow: '05 POSITION — CORE PHILOSOPHY',
    title: 'Quality of Thinking Deserves Quality of Communication.',
    body: "When you press 'stop recording', you shouldn't have to think about what happens next. Your online presence should match your real-world caliber.",
    tone: 'off-white',
  },
  {
    id: 'contact',
    beat: '06',
    eyebrow: '06 CONTACT — START A DIALOGUE',
    title: "Let's Make the Work Sound Like You.",
    body: 'If the quality of your business has outgrown its current online representation, let’s design a system that scales your voice.',
    tone: 'off-white',
    cta: {
      label: 'Schedule Discovery Call',
      href: 'https://cal.com/parmbeer/discovery',
    },
  },
];

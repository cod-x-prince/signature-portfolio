import { Metadata } from 'next';
import { siteConfig } from '@/content/site';
import { ContentSystemWorld } from '@/components/experiments/content-system/ContentSystemWorld';

export const metadata: Metadata = {
  title: 'Content System Experiment — Cinematic Camera Through Four Chapters',
  description:
    'An isolated spatial experiment where the viewport acts as a camera traveling vertically through four physical chapters of the Content System.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function ContentSystemExperimentPage() {
  return <ContentSystemWorld />;
}

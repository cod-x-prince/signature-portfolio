import type { Metadata } from 'next';
import { siteConfig } from '@/content/site';
import { HorizontalExperience } from '@/components/horizontal/HorizontalExperience';

export const metadata: Metadata = {
  title: 'Horizontal Experience — Parmbeer Singh',
  description:
    'An isolated horizontal narrative experience demonstrating the 6-beat editorial positioning and 4R methodology of Parmbeer Singh.',
  alternates: {
    canonical: `${siteConfig.siteUrl}/horizontal`,
  },
  openGraph: {
    title: 'Horizontal Experience — Parmbeer Singh',
    description:
      'An isolated horizontal narrative experience demonstrating the 6-beat editorial positioning and 4R methodology of Parmbeer Singh.',
    url: `${siteConfig.siteUrl}/horizontal`,
  },
};

export default function HorizontalPage() {
  return (
    <>
      <h1 className="sr-only">
        Parmbeer Singh — Horizontal Narrative Portfolio Experience
      </h1>
      <HorizontalExperience />
    </>
  );
}

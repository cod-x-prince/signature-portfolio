import { Metadata } from 'next';
import { siteConfig } from '@/content/site';
import { WorkPreview } from '@/components/sections/WorkPreview';
import { ContactResolution } from '@/components/sections/ContactResolution';
import { PageTransition } from '@/components/layout/PageTransition';

export const metadata: Metadata = {
  title: 'Selected Editorial Work & Film Archive',
  description:
    'Explore authentic video editing, SaaS explainers, and motion design case studies created for founders and operators.',
  alternates: {
    canonical: `${siteConfig.siteUrl}/work`,
  },
  openGraph: {
    title: 'Selected Editorial Work & Film Archive | PARMBEER SINGH',
    description:
      'Explore authentic video editing, SaaS explainers, and motion design case studies created for founders and operators.',
    url: `${siteConfig.siteUrl}/work`,
  },
};

export default function WorkPage() {
  return (
    <PageTransition>
      <div className="w-full pt-20 world-charcoal bg-charcoal text-off-white">
        <section className="px-6 py-12 md:px-16 border-b border-off-white/10">
          <div className="mx-auto max-w-7xl">
            <span className="font-sans text-xs uppercase tracking-[0.25em] text-off-white/40 block font-mono mb-2">
              ROUTE // /WORK
            </span>
            <h1 className="font-display text-4xl font-bold tracking-tight text-off-white md:text-6xl">
              Selected Work & Archives
            </h1>
            <p className="font-serif italic text-lg text-off-white/80 mt-3 max-w-2xl">
              Honest visual representation. No fabricated outcomes or inflated portfolio volume.
            </p>
          </div>
        </section>
        <WorkPreview />
        <ContactResolution />
      </div>
    </PageTransition>
  );
}

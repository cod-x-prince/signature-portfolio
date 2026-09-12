import { Metadata } from 'next';
import { siteConfig } from '@/content/site';
import { PortraitMoment } from '@/components/sections/PortraitMoment';
import { PositioningStatement } from '@/components/sections/PositioningStatement';
import { ContactResolution } from '@/components/sections/ContactResolution';
import { PageTransition } from '@/components/layout/PageTransition';

export const metadata: Metadata = {
  title: 'About Parmbeer Singh — Worldview & Philosophy',
  description:
    'Meet Parmbeer Singh. Creator worldview, personal strategy, and the philosophy behind luxury content systems.',
  alternates: {
    canonical: `${siteConfig.siteUrl}/about`,
  },
  openGraph: {
    title: 'About Parmbeer Singh | PARMBEER SINGH',
    description:
      'Meet Parmbeer Singh. Creator worldview, personal strategy, and the philosophy behind luxury content systems.',
    url: `${siteConfig.siteUrl}/about`,
  },
};

export default function AboutPage() {
  return (
    <PageTransition>
      <div className="w-full pt-20 world-soft-white bg-off-white text-charcoal">
        <section className="px-6 py-12 md:px-16 border-b border-charcoal/10">
          <div className="mx-auto max-w-7xl">
            <span className="font-sans text-xs uppercase tracking-[0.25em] text-charcoal/40 block font-mono mb-2">
              ROUTE // /ABOUT
            </span>
            <h1 className="font-display text-4xl font-bold tracking-tight text-charcoal md:text-6xl">
              About Parmbeer Singh
            </h1>
            <p className="font-serif italic text-lg text-charcoal/80 mt-3 max-w-2xl">
              Creator worldview, personal strategy, and creative trust.
            </p>
          </div>
        </section>
        <PortraitMoment />
        <PositioningStatement />
        <ContactResolution />
      </div>
    </PageTransition>
  );
}

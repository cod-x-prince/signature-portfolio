import { Metadata } from 'next';
import { siteConfig } from '@/content/site';
import { MethodSection } from '@/components/sections/method/MethodSection';
import { ContactResolution } from '@/components/sections/ContactResolution';
import { PageTransition } from '@/components/layout/PageTransition';

export const metadata: Metadata = {
  title: 'The Method — Content Strategy & Production System',
  description:
    'Understand, Shape, Create, Systemize: A structured 4-stage system for turning founder thinking into high-trust communication.',
  alternates: {
    canonical: `${siteConfig.siteUrl}/method`,
  },
  openGraph: {
    title: 'The Method | PARMBEER SINGH',
    description:
      'Understand, Shape, Create, Systemize: A structured 4-stage system for turning founder thinking into high-trust communication.',
    url: `${siteConfig.siteUrl}/method`,
  },
};

export default function MethodPage() {
  return (
    <PageTransition>
      <div className="w-full pt-20 world-charcoal bg-charcoal text-off-white">
        <section className="px-6 py-12 md:px-16 border-b border-off-white/10">
          <div className="mx-auto max-w-7xl">
            <span className="font-sans text-xs uppercase tracking-[0.25em] text-off-white/40 block font-mono mb-2">
              ROUTE // /METHOD
            </span>
            <h1 className="font-display text-4xl font-bold tracking-tight text-off-white md:text-6xl">
              The Method
            </h1>
            <p className="font-serif italic text-lg text-off-white/80 mt-3 max-w-2xl">
              Understand → Shape → Create → Systemize: A simple system for turning ideas into communication that feels like you.
            </p>
          </div>
        </section>
        <MethodSection />
        <ContactResolution />
      </div>
    </PageTransition>
  );
}

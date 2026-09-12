import { Metadata } from 'next';
import { siteConfig } from '@/content/site';
import { ContactResolution } from '@/components/sections/ContactResolution';
import { PageTransition } from '@/components/layout/PageTransition';

export const metadata: Metadata = {
  title: 'Start a Conversation — Book a Discovery Call',
  description:
    'Schedule a 1-on-1 discovery call or inquire directly about founder content systems and editorial partnerships.',
  alternates: {
    canonical: `${siteConfig.siteUrl}/contact`,
  },
  openGraph: {
    title: 'Start a Conversation | PARMBEER SINGH',
    description:
      'Schedule a 1-on-1 discovery call or inquire directly about founder content systems and editorial partnerships.',
    url: `${siteConfig.siteUrl}/contact`,
  },
};

export default function ContactPage() {
  return (
    <PageTransition>
      <div className="w-full pt-20">
        <h1 className="sr-only">
          Start Something Worth Saying — Discovery & Inquiries
        </h1>
        <ContactResolution />
      </div>
    </PageTransition>
  );
}

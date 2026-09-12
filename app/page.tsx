import { Metadata } from 'next';
import { siteConfig } from '@/content/site';
import { HomeClient } from '@/components/sections/HomeClient';

export const metadata: Metadata = {
  title: siteConfig.title,
  description: siteConfig.description,
  alternates: {
    canonical: siteConfig.siteUrl,
  },
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    url: siteConfig.siteUrl,
  },
};

export default function HomePage() {
  return (
    <>
      <h1 className="sr-only">
        PARMBEER SINGH — Luxury Editorial Studio & Content Systems
      </h1>
      <HomeClient />
    </>
  );
}

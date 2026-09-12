import type { Metadata, Viewport } from 'next';
import { Playfair_Display } from 'next/font/google';
import './globals.css';
import { siteConfig } from '@/content/site';
import { featuredWork } from '@/content/work';
import { FloatingNavigation } from '@/components/navigation/FloatingNavigation';
import { EditorialLineNavigation } from '@/components/navigation/EditorialLineNavigation';
import { BrandSignature } from '@/components/navigation/BrandSignature';
import { CustomBlendCursor } from '@/components/ui/CustomBlendCursor';
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider';
import { SectionTransitionProvider } from '@/components/transitions/SectionTransitionProvider';

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-serif',
  style: ['normal', 'italic'],
  weight: ['400', '600'],
});

export const viewport: Viewport = {
  themeColor: '#050505',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: siteConfig.title,
    template: '%s | PARMBEER SINGH',
  },
  description: siteConfig.description,
  keywords: [
    'Founder Content Systems',
    'Executive Video Editing',
    'Luxury Editorial Studio',
    '4R Content Method',
    'Motion Design',
    'Strategic Video Production',
    'Parmbeer Singh',
  ],
  authors: [{ name: siteConfig.name, url: siteConfig.siteUrl }],
  creator: siteConfig.name,
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteConfig.siteUrl,
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [
      {
        url: `${siteConfig.siteUrl}/v-poster.jpg`,
        width: 1920,
        height: 1080,
        alt: `${siteConfig.name} — Luxury Editorial Studio & Content Systems`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.title,
    description: siteConfig.description,
    images: [`${siteConfig.siteUrl}/v-poster.jpg`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${siteConfig.siteUrl}/#person`,
        name: siteConfig.name,
        url: siteConfig.siteUrl,
        image: `${siteConfig.siteUrl}${siteConfig.portraitUrl}`,
        jobTitle: 'Creative Director & Content Systems Architect',
        description: siteConfig.description,
        email: siteConfig.contactEmail,
        sameAs: [siteConfig.bookingUrl],
      },
      {
        '@type': 'WebSite',
        '@id': `${siteConfig.siteUrl}/#website`,
        url: siteConfig.siteUrl,
        name: siteConfig.name,
        publisher: { '@id': `${siteConfig.siteUrl}/#person` },
      },
      {
        '@type': 'VideoObject',
        name: `${featuredWork.title} — ${siteConfig.name}`,
        description: featuredWork.summary,
        thumbnailUrl: `${siteConfig.siteUrl}${featuredWork.posterUrl}`,
        contentUrl: `${siteConfig.siteUrl}${featuredWork.videoUrl}`,
        uploadDate: '2026-01-01T00:00:00Z',
      },
    ],
  };

  return (
    <html lang="en" className={playfairDisplay.variable} suppressHydrationWarning>
      <head>
        {/* Safe Fontshare CDN links for Clash Display & Satoshi */}
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=clash-display@700,600,500&f[]=satoshi@700,500,400&display=swap"
        />
        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      </head>
      <body className="bg-charcoal text-off-white selection:bg-off-white selection:text-charcoal antialiased font-sans" suppressHydrationWarning>
        <SmoothScrollProvider>
          <SectionTransitionProvider>
            {/* Global Custom Blend-Mode Cursor (Desktop) */}
            <CustomBlendCursor />

            {/* Global Persistent Top-Center Brand Signature */}
            <BrandSignature />

            {/* Global Desktop Editorial Line Navigation Rail (Left Side) */}
            <EditorialLineNavigation />

            {/* Mobile-Only Drawer Trigger & Menu Overlay (lg:hidden) */}
            <FloatingNavigation />

            {/* Main Content Area */}
            <main className="w-full relative min-h-screen">
              {children}
            </main>
          </SectionTransitionProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}

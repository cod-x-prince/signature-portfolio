export interface ClientProofMetricDetail {
  label: string;
  value: string;
  note?: string;
}

export interface ClientProofProfile {
  id: string;
  clientName: string;
  handle: string;
  link: string;
  reelUrl: string;
  category: string;
  primaryStat: string;
  statValue: string;
  statUnit: string;
  statCaption: string;
  meta: string;
  marquee: string;
  imageUrl: string;
  summary: string;
  tools: string[];
  profitMetric?: ClientProofMetricDetail;
}

export const clientProofProfiles: ClientProofProfile[] = [
  {
    id: 'piyushbuilds',
    clientName: 'Piyush Khurana',
    handle: '@piyushbuilds',
    link: 'https://www.instagram.com/piyushbuilds/',
    reelUrl: 'https://www.instagram.com/reel/Db-1x-nTvh5/',
    category: 'SaaS Product Video',
    primaryStat: '145K+ VIEWS',
    statValue: '145K+',
    statUnit: 'VIEWS',
    statCaption: 'Pinned Instagram Reel',
    meta: '145K+ VIEWS',
    marquee: '145K VIEWS · @PIYUSHBUILDS · SAAS PRODUCT VIDEO · DAVINCI RESOLVE & FUSION',
    imageUrl: '/media/proof/saas-product-145k.png',
    summary:
      "Piyush's freelancer SaaS was free for anyone who wanted it. I guided him to commercialize it and made simple, relatable content for his exact audience. One video hit 145K views, his followers doubled, and within a month he had 200+ paying users.",
    tools: ['DaVinci Resolve', 'Fusion Motion'],
  },
  {
    id: 'artmantram',
    clientName: 'ArtMantram',
    handle: '@artmantram',
    link: 'https://www.instagram.com/artmantram/',
    reelUrl: 'https://www.instagram.com/reel/DdL34XZx81c/',
    category: 'Personal Brand Video',
    primaryStat: '20K+ VIEWS',
    statValue: '20K+',
    statUnit: 'VIEWS',
    statCaption: 'Instagram Reel Proof',
    meta: '20K+ VIEWS',
    marquee: '20K+ VIEWS · @ARTMANTRAM · PERSONAL BRAND · CUSTOM VISUAL IDENTITY',
    imageUrl: '/media/proof/personal-brand-20k.png',
    summary:
      "Artmantram's founder wanted to open Bangalore's first art village and reach as many people as possible with the idea. I built her branding around a consistent, distinctive colour palette, then edited her video to be simple and relatable, using her own B-roll. It crossed 20K views.",
    tools: ['Brand Kit', 'Visual Assets'],
  },
  {
    id: 'black-mamba-boxing',
    clientName: 'Black Mamba Boxing',
    handle: 'Verified Reel',
    link: 'https://www.instagram.com/reel/DgUSQOBM1ro/',
    reelUrl: 'https://www.instagram.com/reel/DgUSQOBM1ro/',
    category: 'End-to-End Video Production',
    primaryStat: '8.5K+ VIEWS',
    statValue: '8.5K+',
    statUnit: 'VIEWS',
    statCaption: 'First Published Reel',
    meta: '8.5K+ VIEWS',
    marquee: '8.5K+ VIEWS · FIRST VIDEO · END-TO-END SCRIPTING, SHOOT & FINAL EDIT',
    imageUrl: '/media/proof/end-to-end-9k.png',
    summary:
      'Black Mamba trained boxers in an open stadium and wanted to become a real gym business. When an amateur boxer started creating content for them, I handled the full production and built their brand kit, including a custom font called Roundhouse.',
    tools: ['Scripting & Shoot', 'Final Edit'],
  },
];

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
    primaryStat: '145K VIEWS',
    statValue: '145K',
    statUnit: 'VIEWS',
    statCaption: 'Pinned Instagram Reel',
    meta: '145K VIEWS',
    marquee: '145K VIEWS · @PIYUSHBUILDS · SAAS PRODUCT VIDEO · DAVINCI RESOLVE & FUSION',
    imageUrl: '/media/proof/saas-product-145k.png',
    summary:
      'Edited the video and built motion graphics in DaVinci Resolve & Fusion to explain how the SaaS product works.',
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
      "Edited the video, designed custom visual assets, and built a bespoke brand kit matching the creator's personality.",
    tools: ['Brand Kit', 'Visual Assets'],
  },
  {
    id: 'black-mamba-boxing',
    clientName: 'Black Mamba Boxing',
    handle: 'Verified Reel',
    link: 'https://www.instagram.com/reel/DgUSQOBM1ro/',
    reelUrl: 'https://www.instagram.com/reel/DgUSQOBM1ro/',
    category: 'End-to-End Video Production',
    primaryStat: '8,695 VIEWS',
    statValue: '8,695',
    statUnit: 'VIEWS',
    statCaption: 'First Published Reel',
    meta: '8,695 VIEWS',
    marquee: '8,695 VIEWS · FIRST VIDEO · END-TO-END SCRIPTING, SHOOT & FINAL EDIT',
    imageUrl: '/media/proof/end-to-end-9k.png',
    summary:
      'Handled everything solo: scripting, choosing locations, shooting footage, planning, and editing the final cut.',
    tools: ['Scripting & Shoot', 'Final Edit'],
  },
];

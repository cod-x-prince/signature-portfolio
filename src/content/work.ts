export interface WorkItem {
  id: string;
  title: string;
  subtitle: string;
  videoUrl: string;
  posterUrl: string;
  summary: string;
  format: string;
  genre: string;
  role: string;
  approach: string;
}

export const featuredWork: WorkItem = {
  id: 'showreel',
  title: 'Founder Content Showreel',
  subtitle: 'Selected Strategic & Editorial Work',
  videoUrl: '/showreel.mp4',
  posterUrl: '/showreel-poster.jpg',
  summary: 'A curated demonstration of clarity, tone, and visual positioning.',
  format: '16:9 Showcase',
  genre: 'Cinematic Reel',
  role: 'Direction & Full Post-Production',
  approach: 'High-impact editorial cut introducing brand identity.',
};

export const portfolioWork: WorkItem[] = [
  {
    id: 'v',
    title: 'SaaS Explainer',
    subtitle: 'SaaS Industry · Reel 9:16',
    videoUrl: '/v.mp4',
    posterUrl: '/v-poster.jpg',
    summary: 'Full post-production edit maintaining SaaS product identity while elevating visual quality.',
    format: 'Reel 9:16',
    genre: 'SaaS Industry',
    role: 'Design & Full Post-Production',
    approach: 'Maintained core SaaS product identity while maximizing visual production quality within budget.',
  },
  {
    id: 'v2',
    title: 'Product Explainer',
    subtitle: 'SaaS Industry · Reel 9:16',
    videoUrl: '/v2.mp4',
    posterUrl: '/v2-poster.jpg',
    summary: 'Custom screen-recording UI frame with clear overlay captions for instant feature comprehension.',
    format: 'Reel 9:16',
    genre: 'SaaS Industry',
    role: 'Asset Management & Post-Production',
    approach: 'Built custom UI frames around raw screen recordings with clear caption callouts for effortless viewer onboarding.',
  },
  {
    id: 'v3',
    title: 'Motion Essay',
    subtitle: 'Case Study · Reel 9:16',
    videoUrl: '/v3.mp4',
    posterUrl: '/v3-poster.jpg',
    summary: 'Full creative direction from script breakdown and voiceover to resource sourcing and motion animation.',
    format: 'Reel 9:16',
    genre: 'Case Study',
    role: 'Direction, Script Analysis & Voiceover',
    approach: 'Analyzed raw script, recorded voiceover, curated resource manifests, and directed end-to-end motion animation.',
  },
  {
    id: 'v4',
    title: 'Healthcare Showcase',
    subtitle: 'Medical / Doctor · Reel 9:16',
    videoUrl: '/v4.mp4',
    posterUrl: '/v4-poster.jpg',
    summary: 'Custom-designed vector graphics built from scratch and animated to pass selection trials.',
    format: 'Reel 9:16',
    genre: 'Medical / Doctor',
    role: 'Custom Graphic Design & Motion',
    approach: 'Designed vector healthcare assets from scratch and animated motion sequences for client trial selection.',
  },
  {
    id: 'v5',
    title: 'Finance & Trading',
    subtitle: 'Trading & Finance · Reel 9:16',
    videoUrl: '/v5.mp4',
    posterUrl: '/v5-poster.jpg',
    summary: 'Custom financial infographics and animated trading motion graphics built for selection trial.',
    format: 'Reel 9:16',
    genre: 'Trading & Finance',
    role: 'Custom Motion Design & Editing',
    approach: 'Hand-designed financial infographics and animated market data sequences built for high-retention engagement.',
  },
];

export const archiveHoldingState = {
  title: 'COMING INTO FOCUS',
  description: 'The archive is taking shape. A selection of work will live here as the stories behind it become ready to tell.',
};

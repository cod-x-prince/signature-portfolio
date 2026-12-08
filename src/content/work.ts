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
  problem?: string;
  whatIDid?: string;
  outcome?: string;
}

export const portfolioWork: WorkItem[] = [
  {
    id: 'v',
    title: 'SaaS Explainer',
    subtitle: 'SaaS Industry · Reel 9:16',
    videoUrl: '/media/delivery/v-1080p.mp4',
    posterUrl: '/v-poster.jpg',
    summary: 'Full post-production edit maintaining SaaS product identity while elevating visual quality.',
    format: 'Reel 9:16',
    genre: 'SaaS Industry',
    role: 'Design & Full Post-Production',
    approach: 'Maintained core SaaS product identity while maximizing visual production quality.',
    problem: 'Raw product footage risked losing brand identity and visual clarity in a fast-paced vertical format.',
    whatIDid: 'Structured a rhythm-driven cut, designed custom visual overlays, and refined post-production pacing around key workflows.',
    outcome: 'A cohesive product reel that preserves brand identity with elevated visual finish.',
  },
  {
    id: 'v2',
    title: 'Product Explainer',
    subtitle: 'SaaS Industry · Reel 9:16',
    videoUrl: '/media/delivery/v2-1080p.mp4',
    posterUrl: '/v2-poster.jpg',
    summary: 'Custom screen-recording UI frame with clear overlay captions for instant feature comprehension.',
    format: 'Reel 9:16',
    genre: 'SaaS Industry',
    role: 'Asset Management & Post-Production',
    approach: 'Built custom UI frames around raw screen recordings with clear caption callouts for effortless viewer onboarding.',
    problem: 'Raw screen recordings felt visually unpolished and difficult to follow at rapid mobile viewing speeds.',
    whatIDid: 'Built bespoke UI containment frames and paired them with sequenced caption callouts highlighting core features.',
    outcome: 'Clear feature comprehension and frictionless viewer onboarding within seconds.',
  },
  {
    id: 'v3',
    title: 'Motion Essay',
    subtitle: 'Case Study · Reel 9:16',
    videoUrl: '/media/delivery/v3-1080p.mp4',
    posterUrl: '/v3-poster.jpg',
    summary: 'Full creative direction from script breakdown and voiceover to resource sourcing and motion animation.',
    format: 'Reel 9:16',
    genre: 'Case Study',
    role: 'Direction, Script Analysis & Voiceover',
    approach: 'Analyzed raw script, recorded voiceover, curated resource manifests, and directed end-to-end motion animation.',
    problem: 'Translating a dense, abstract conceptual script into an engaging visual case study without losing narrative depth.',
    whatIDid: 'Broke down script pacing, directed voiceover delivery, curated archival visual assets, and animated motion sequences.',
    outcome: 'A dynamic editorial motion essay that makes complex ideas accessible and compelling.',
  },
  {
    id: 'v4',
    title: 'Healthcare Showcase',
    subtitle: 'Medical / Doctor · Reel 9:16',
    videoUrl: '/media/delivery/v4-1080p.mp4',
    posterUrl: '/v4-poster.jpg',
    summary: 'Custom-designed vector graphics built from scratch and animated for client presentation.',
    format: 'Reel 9:16',
    genre: 'Medical / Doctor',
    role: 'Custom Graphic Design & Motion',
    approach: 'Designed vector healthcare assets from scratch and directed end-to-end motion animation sequences.',
    problem: 'Standard medical topics often rely on generic stock imagery that lacks distinctive visual personality.',
    whatIDid: 'Designed tailored medical vector illustrations from scratch and built smooth explanatory motion sequences.',
    outcome: 'A clean, distinctive visual presentation engineered for professional healthcare communication.',
  },
  {
    id: 'v5',
    title: 'Finance & Trading',
    subtitle: 'Trading & Finance · Reel 9:16',
    videoUrl: '/v5.mp4',
    posterUrl: '/v5-poster.jpg',
    summary: 'Custom financial infographics and animated trading motion graphics for high-retention engagement.',
    format: 'Reel 9:16',
    genre: 'Trading & Finance',
    role: 'Custom Motion Design & Editing',
    approach: 'Hand-designed financial infographics and animated market data sequences built for high-retention engagement.',
    problem: 'Dense market data and complex trading charts can quickly overwhelm viewers and cause viewer drop-off.',
    whatIDid: 'Hand-designed financial infographics and animated market data sequences built for clear retention.',
    outcome: 'High-retention visual storytelling that makes financial mechanics intuitive to absorb.',
  },
];

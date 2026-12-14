export interface WorkSpec {
  label: string;
  value: string;
}

export interface WorkItem {
  id: string;
  title: string;
  subtitle: string;
  videoUrl: string;
  posterUrl: string;
  summary: string;
  platform: string;
  niche: string;
  whatIDid: string;
  result: string;
  approach: string;
  problem: string;
  solution: string;
  outcome?: string;
}

export const portfolioWork: WorkItem[] = [
  {
    id: '145k-viral-reel',
    title: '145K+ Reel',
    subtitle: 'Personal Brand, SaaS · Instagram',
    videoUrl: '/media/delivery/145k-viral-reel.mp4',
    posterUrl: '/media/delivery/145k-viral-reel-poster.jpg',
    summary:
      'Founder-led vertical reel combining talking-head hooks and kinetic workflow graphics that reached 145K+ views and drove 200+ paying users.',
    platform: 'Instagram',
    niche: 'Personal Brand, SaaS',
    whatIDid: 'Visual Design',
    result: '145K+ Views · 200+ Paid Users',
    approach:
      'Repositioned a free freelancer tool into a clear commercial offer with relatable hooks and fast workflow visuals.',
    problem:
      'A free SaaS product struggled to stand out or convert casual developer viewers into paying customers.',
    solution:
      'Shaped a sharp founder hook, cut tight talking-head rhythm, and animated clean workflow diagrams that turned viewers into 200+ paying users.',
    outcome: 'Crossed 145K+ organic views, doubled followers, and drove 200+ paid signups in a month.',
  },
  {
    id: 'artmantram-story',
    title: 'Founder Story',
    subtitle: 'Personal Brand, Art · Instagram',
    videoUrl: '/media/delivery/artmantram-story.mp4',
    posterUrl: '/media/delivery/artmantram-story-poster.jpg',
    summary:
      'Editorial storytelling reel pairing archival cutouts, warm paper textures, and crisp captions to introduce ArtMantram’s founder.',
    platform: 'Instagram',
    niche: 'Personal Brand, Art',
    whatIDid: 'Defining Colours & Creating Visuals',
    result: 'Visibility and support to so many people',
    approach:
      'Built a warm tactile aesthetic with framed archival photographs and signature terracotta typography.',
    problem:
      'Long spoken founder backstory risked feeling static on camera without visual anchors to hold audience attention.',
    solution:
      'Layered framed archival portraits on textured paper backdrops with timed editorial captions to bring every chapter of the story to life.',
    outcome: 'Visibility and support to so many people while establishing an unmistakable visual signature for the founder.',
  },
  {
    id: 'artmantram-village',
    title: 'Art Village',
    subtitle: 'Personal Brand, Art · Instagram',
    videoUrl: '/media/delivery/artmantram-village.mp4',
    posterUrl: '/media/delivery/artmantram-village-poster.jpg',
    summary:
      'Vision-driven cultural reel introducing Bangalore’s first art village and the people behind it with bespoke portrait cards.',
    platform: 'Instagram',
    niche: 'Personal Brand, Art',
    whatIDid: 'Defining Colours & Creating Visuals',
    result: 'Visibility and support to so many people',
    approach:
      'Paired candid interview footage with bespoke depth-lit portrait cards and restrained serif callouts.',
    problem:
      'Communicating an ambitious cultural project to a broad local audience required warmth and clarity without feeling promotional.',
    solution:
      'Structured the founder’s own B-roll around bespoke portrait cards and clean subtitle pacing so the vision felt personal and shareable.',
    outcome: 'Visibility and support to so many people across Bangalore’s art community, crossing 20K+ organic views.',
  },
  {
    id: 'drishyam-exhibition',
    title: 'DrishyAM Art',
    subtitle: 'Personal Brand, Art · Instagram',
    videoUrl: '/media/delivery/drishyam-exhibition.mp4',
    posterUrl: '/media/delivery/drishyam-exhibition-poster.jpg',
    summary:
      'Split-screen cultural showcase blending fine-art gallery visuals with outdoor presenter storytelling for DrishyAM.',
    platform: 'Instagram',
    niche: 'Personal Brand, Art',
    whatIDid: 'Defining Colours & Creating Visuals',
    result: 'Visibility and support to so many people',
    approach:
      'Combined rich Indian art exhibition imagery above the presenter frame so viewers absorb both atmosphere and narrative.',
    problem:
      'Standard talking-head exhibition promos fail to show the richness of the artwork while the speaker explains the concept.',
    solution:
      'Created a clean split-screen composition pairing curated gallery visuals with grounded presenter framing and bold section titles.',
    outcome: 'Visibility and support to so many people while showcasing both artwork and narrative simultaneously.',
  },
  {
    id: 'perception-essay',
    title: 'Concept Video',
    subtitle: 'Motion Graphic & Typography · Instagram',
    videoUrl: '/media/delivery/perception-essay.mp4',
    posterUrl: '/media/delivery/perception-essay-poster.jpg',
    summary:
      'Kinetic typography visual essay breaking down why viewer attention works differently across modern creator formats.',
    platform: 'Instagram',
    niche: 'Motion Graphic & Typography',
    whatIDid: 'Concept, Design & Motion',
    result: 'Learning purpose',
    approach:
      'Replaced traditional talking-head narration with expressive grid-based typography and side-by-side creator breakdowns.',
    problem:
      'Explaining abstract editing psychology in under 30 seconds easily loses viewers if visuals stay flat.',
    solution:
      'Animated bold kinetic typography over crisp grid textures and curved comparison cards to make pacing concepts immediately visible.',
    outcome: 'Built as a learning exploration into high-retention pacing and editorial motion craft.',
  },
  {
    id: 'agency-offer-ad',
    title: 'Agency Ad',
    subtitle: 'B2B Service Ad · Instagram',
    videoUrl: '/media/delivery/agency-offer-ad.mp4',
    posterUrl: '/media/delivery/agency-offer-ad-poster.jpg',
    summary:
      'Direct-response service reel showcasing live website builds, SEO structure, and curved banner transitions for lead generation.',
    platform: 'Instagram',
    niche: 'B2B Service Ad',
    whatIDid: 'Motion Graphics & Ad Editing',
    result: 'Increasing trust and CCR increased',
    approach:
      'Turned a multi-step web and SEO service breakdown into a crisp, visual-first ad with smooth screen transitions.',
    problem:
      'Service ads explaining technical deliverables like SEO and site structure often feel dry and fail to prove craft visually.',
    solution:
      'Paired direct founder delivery with floating site previews, glowing depth backdrops, and structured step banners for effortless clarity.',
    outcome: 'Increased viewer trust and improved conversion rate (CCR) by proving visual capability immediately.',
  },
  {
    id: 'v2',
    title: 'Product Explainer',
    subtitle: 'SaaS · Instagram',
    videoUrl: '/media/delivery/v2-1080p.mp4',
    posterUrl: '/v2-poster.jpg',
    summary:
      'Custom screen-recording UI frame with sequenced caption callouts built for effortless product onboarding.',
    platform: 'Instagram',
    niche: 'SaaS',
    whatIDid: 'UI Framing & Post-Production',
    result: 'Viewers easily understood the demo on how to use the web app (SuperProfile)',
    approach:
      'Built custom UI frames around raw screen recordings with clear caption callouts for effortless viewer onboarding.',
    problem:
      'Raw screen recordings felt cramped and difficult to follow at rapid vertical mobile viewing speeds.',
    solution:
      'Engineered bespoke UI containment frames paired with sequenced callout captions so every workflow clicks within seconds.',
    outcome: 'Viewers easily understood the demo on how to use the SuperProfile web app within seconds.',
  },
  {
    id: 'v3',
    title: 'Hook Design',
    subtitle: 'Motion Hook · Instagram',
    videoUrl: '/media/delivery/v3-1080p.mp4',
    posterUrl: '/v3-poster.jpg',
    summary:
      'End-to-end creative direction from script breakdown and voiceover to archival sourcing and motion animation.',
    platform: 'Instagram',
    niche: 'Motion Hook',
    whatIDid: 'Direction, Script & Motion',
    result: 'Learned hooks and sound designing',
    approach:
      'Analyzed the raw script, directed voiceover delivery, curated archival visuals, and animated cohesive motion sequences.',
    problem:
      'Translating a dense conceptual script into an engaging short-form film risked losing nuance or pacing.',
    solution:
      'Restructured the script beats, directed voiceover cadence, and built bespoke motion sequences that make complex ideas clear.',
    outcome: 'Strengthened hook design and sound designing craft while making complex ideas compelling.',
  },
];

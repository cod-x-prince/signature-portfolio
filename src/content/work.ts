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
    id: 'international-client',
    title: 'International Client',
    subtitle: 'Talking Head / Motion Graphics · Instagram',
    videoUrl: '/media/delivery/international-client.mp4',
    posterUrl: '/media/delivery/international-client-poster.jpg',
    summary:
      "A clean use of motion graphics and typography to establish brand identity in the viewer's mind.",
    platform: 'Instagram',
    niche: 'Talking Head / Motion Graphics',
    whatIDid: 'Post-Production & Asset Generation',
    result: 'Explains how founders use AI to 100x growth in the easiest way.',
    approach:
      'Combined talking-head cadence with crisp bespoke motion graphics and clean typography.',
    problem:
      'Design the video to look premium, simplify the concept, and keep it clean and easy to understand.',
    solution:
      'Built custom editorial typography, high-contrast comparison charts, and structured pacing that make the AI growth thesis effortless to follow.',
    outcome:
      'Delivered a clear, high-trust talking-head edit that made the AI workflow immediately understandable.',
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
];

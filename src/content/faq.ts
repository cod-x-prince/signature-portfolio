export interface FaqItem {
  question: string;
  answer: string;
}

export const faqItems: readonly FaqItem[] = [
  {
    question: 'What types of videos do you edit?',
    answer:
      'I edit high-retention short-form vertical videos for Instagram Reels, YouTube Shorts, and TikTok, alongside talking-head founder videos and podcast clip repurposing. I also produce narrative storytelling edits, performance ad creatives, and event recap films in both 4K vertical (9:16) and horizontal (16:9) formats tailored to your brand.',
  },
  {
    question: 'Who do you typically work with?',
    answer:
      'I partner with founders, entrepreneurs, CEOs, coaches, consultants, podcasters, and content creators who want consistent, high-performing video content without spending hours in post-production. Whether you are building a founder personal brand, launching a SaaS product, or scaling client acquisition, I handle editing and creative direction end to end.',
  },
  {
    question: 'What software do you use for editing and motion graphics?',
    answer:
      'I edit, pace, color grade, and sound design exclusively in DaVinci Resolve for broadcast-grade finishing and consistent visual tone. For procedural motion graphics, kinetic typography, and custom UI or data animations, I use Cavalry, allowing fast iteration and bespoke visual systems tailored to each founder’s brand identity.',
  },
  {
    question: 'What is your typical turnaround time?',
    answer:
      'Most short-form Reels, Shorts, and podcast clips are delivered within 48 to 72 hours after receiving raw footage and direction. Larger storytelling edits, performance ad packages, or multi-video monthly retainers follow a predictable weekly schedule, and if anything ever shifts, you will hear it from me first.',
  },
  {
    question: 'How do clients send raw footage and start a project?',
    answer:
      'Book a 20-minute intro call via Cal.com or email contact@parmbeer.cv with a rough idea of what you are building. Once aligned, you upload raw footage to a shared Google Drive or Frame.io folder, and I take care of scripting support, editing, motion graphics, revisions, and final delivery.',
  },
];

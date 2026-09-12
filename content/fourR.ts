export interface FourRStage {
  id: string;
  step: string;
  title: string;
  coreIdea: string;
  summary: string;
  keyThought: string;
  questions: string[];
  successState: string;
}

export const fourRStages: FourRStage[] = [
  {
    id: 'reveal',
    step: '01',
    title: 'Reveal',
    coreIdea: 'Understand before creating.',
    summary: 'Understand the founder, the audience, and the message worth sharing before touching the timeline.',
    keyThought: 'I can’t represent someone I don’t understand.',
    questions: [
      'What do you do, and who is it for?',
      'How do you want people to perceive your expertise?',
      'What opportunities are you trying to attract?',
    ],
    successState: 'The content should still feel like you even without your face on screen.',
  },
  {
    id: 'refine',
    step: '02',
    title: 'Refine',
    coreIdea: 'Clarity before polish.',
    summary: 'Find what matters and remove the noise. Shape raw ideas into clear, compelling communication.',
    keyThought: 'Remove confusion. Keep meaning.',
    questions: [
      'What is the one central message here?',
      'What is unnecessary or distracting?',
      'Would an intelligent stranger understand this in 5 seconds?',
    ],
    successState: 'Someone watches once and understands exactly what you meant.',
  },
  {
    id: 'represent',
    step: '03',
    title: 'Represent',
    coreIdea: 'Make the quality visible.',
    summary: 'Make the content feel like the person and business behind it. Elevate typography, audio, and visual pacing.',
    keyThought: 'Your online presence should match your real-world caliber.',
    questions: [
      'Does this visual treatment match your level of expertise?',
      'Is the audio, typography, and pacing elevated?',
    ],
    successState: 'You watch the final cut and think, “this finally represents me.”',
  },
  {
    id: 'repeat',
    step: '04',
    title: 'Repeat',
    coreIdea: 'Build consistency without the mental load.',
    summary: 'Build a repeatable workflow so content no longer depends on motivation or micromanagement.',
    keyThought: 'Consistency is built through systems, not motivation.',
    questions: [
      'Are production workflows completely friction-free?',
      'Is recording the only thing left on your plate?',
    ],
    successState: 'Recording is the only thing left on your plate. Everything after that is handled.',
  },
];

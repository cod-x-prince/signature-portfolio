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
    summary: 'Understand the founder, the audience, and the message worth sharing.',
    keyThought: 'I can’t represent someone I don’t understand.',
    questions: [
      'What do you do, and who is it for?',
      'How do you want people to describe you?',
      'What opportunities are you trying to attract?',
    ],
    successState: 'The content should still feel like you even without your face on screen.',
  },
  {
    id: 'refine',
    step: '02',
    title: 'Refine',
    coreIdea: 'Clarity before polish.',
    summary: 'Shape raw ideas into clear, compelling communication before the final treatment.',
    keyThought: 'Remove confusion. Keep meaning.',
    questions: [
      'What is the one message here?',
      'What is unnecessary?',
      'Would an intelligent stranger understand this?',
    ],
    successState: 'Someone watches once and understands exactly what you meant.',
  },
  {
    id: 'represent',
    step: '03',
    title: 'Represent',
    coreIdea: 'Make the quality visible.',
    summary: 'Craft content that visually matches the quality of the business behind it.',
    keyThought: 'Your online presence should match your real-world expertise.',
    questions: [
      'Does this visual treatment match your level of expertise?',
      'Is the audio, typography, and pacing elevated?',
    ],
    successState: 'You watch the final piece and think, “this finally feels like me.”',
  },
  {
    id: 'repeat',
    step: '04',
    title: 'Repeat',
    coreIdea: 'Build consistency without adding another burden.',
    summary: 'Build a repeatable system so content no longer depends on motivation.',
    keyThought: 'Consistency is built through systems, not motivation.',
    questions: [
      'Are production workflows friction-free?',
      'Is recording the only thing left on your plate?',
    ],
    successState: 'Recording is the only thing left on your plate. Everything after that is handled.',
  },
];

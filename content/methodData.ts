/**
 * Content Strategy & Production System (The Method)
 * 4-State Editorial Sequence & Data Contracts
 * 
 * Strict replacement contract: Replacing a placeholder with a real video
 * requires changing only data properties (src/type) in this file.
 */

export interface MethodMediaConfig {
  type: 'placeholder' | 'video';
  src?: string;
  poster?: string;
  videoUrl?: string;
  posterUrl?: string;
  aspectRatio?: string;
  accentWord?: string;
}

export interface MethodStep {
  id: string;
  num: string; // '01', '02', '03', '04'
  title: string; // 'UNDERSTAND', 'SHAPE', 'CREATE', 'SYSTEMIZE'
  subtitle: string;
  tagline?: string;
  explanation: string;
  deliverables?: string[];
  keyQuestions?: string[];
  media: MethodMediaConfig;
}

export const METHOD_STEPS: MethodStep[] = [
  {
    id: 'understand',
    num: '01',
    title: 'UNDERSTAND',
    subtitle: 'Get clear on the idea before creating.',
    tagline: 'Get clear on the idea before creating.',
    explanation: 'Before anything gets made, I understand what you want to say, who it is for, and what actually matters.',
    deliverables: [
      'Core idea extraction & premise clarity',
      'Target audience & positioning definition',
      'Editorial tone & perspective alignment',
    ],
    keyQuestions: [
      'What is the single sharp idea worth remembering?',
      'Who needs to hear this and why now?',
      'What makes your perspective irreplaceable?',
    ],
    media: {
      type: 'placeholder',
      src: '/media/method/01-understand.mp4',
      videoUrl: '/media/method/01-understand.mp4',
      poster: '/media/method/01-understand-poster.jpg',
      posterUrl: '/media/method/01-understand-poster.jpg',
      aspectRatio: '16:9',
      accentWord: 'PREMISE & CLARITY',
    },
  },
  {
    id: 'shape',
    num: '02',
    title: 'SHAPE',
    subtitle: 'Turn the thinking into a clear story.',
    tagline: 'Turn the thinking into a clear story.',
    explanation: 'I turn the raw thinking into a structure, story, and direction people can actually follow.',
    deliverables: [
      'Narrative architecture & hook engineering',
      'Information hierarchy & flow design',
      'Script polishing & structural blueprint',
    ],
    keyQuestions: [
      'How does the story open to command attention?',
      'Where does the emotional and logical peak land?',
      'How do we eliminate friction and unnecessary noise?',
    ],
    media: {
      type: 'placeholder',
      src: '/media/method/02-shape.mp4',
      videoUrl: '/media/method/02-shape.mp4',
      poster: '/media/method/02-shape-poster.jpg',
      posterUrl: '/media/method/02-shape-poster.jpg',
      aspectRatio: '16:9',
      accentWord: 'NARRATIVE STRUCTURE',
    },
  },
  {
    id: 'create',
    num: '03',
    title: 'CREATE',
    subtitle: 'Make the quality of the thinking visible.',
    tagline: 'Make the quality of the thinking visible.',
    explanation: 'Editing, motion, sound, pacing and visual decisions come together to make the idea feel as strong as it actually is.',
    deliverables: [
      'Precision pacing & rhythmic timeline assembly',
      'Acoustic depth, foley & sound design',
      'Custom typography & kinetic visual styling',
    ],
    keyQuestions: [
      'Does the pacing reflect the authority of the thought?',
      'How does sound design elevate subconscious engagement?',
      'Are visual choices serving meaning or just decoration?',
    ],
    media: {
      type: 'placeholder',
      src: '/media/method/03-create.mp4',
      videoUrl: '/media/method/03-create.mp4',
      poster: '/media/method/03-create-poster.jpg',
      posterUrl: '/media/method/03-create-poster.jpg',
      aspectRatio: '16:9',
      accentWord: 'HIGH-CRAFT EXECUTION',
    },
  },
  {
    id: 'systemize',
    num: '04',
    title: 'SYSTEMIZE',
    subtitle: 'Make good content easier to repeat.',
    tagline: 'Make good content easier to repeat.',
    explanation: 'The goal is not one good piece of content. It is a process you can keep using without carrying the production burden every time.',
    deliverables: [
      'Modular editorial guidelines & assets',
      'Production pipeline streamlining',
      'Repeatable high-velocity publishing engine',
    ],
    keyQuestions: [
      'How do we remove the founder burden from ongoing output?',
      'Which visual frameworks can be consistently leveraged?',
      'How do we scale output while preserving editorial luxury?',
    ],
    media: {
      type: 'placeholder',
      src: '/media/method/04-systemize.mp4',
      videoUrl: '/media/method/04-systemize.mp4',
      poster: '/media/method/04-systemize-poster.jpg',
      posterUrl: '/media/method/04-systemize-poster.jpg',
      aspectRatio: '16:9',
      accentWord: 'REUSABLE SYSTEM',
    },
  },
];

export const methodData = METHOD_STEPS;
export default METHOD_STEPS;

import { portfolioWork, type WorkItem } from '@/content/work';

export interface FormattedWorkItem extends WorkItem {
  index: number;
  indexLabel: string; // e.g. "00-1"
  titleUppercase: string; // e.g. "SAAS EXPLAINER"
  headerLabel: string; // e.g. "// SAAS EXPLAINER"
  descriptors: string[]; // 5 concise punchy editorial lines prefixed with /
  narrativeLead: string;
  narrativeDetail: string;
  problemText: string;
  whatIDidText: string;
  outcomeText: string;
  roleText: string;
  approachText: string;
  genreText: string;
  formatText: string;
}

const PROJECT_DESCRIPTORS_MAP: Record<string, { tags: string[]; narrativeLead: string; narrativeDetail: string }> = {
  v: {
    tags: [
      '/ FORMAT: 9:16 VERTICAL REEL',
      '/ GENRE: B2B SAAS INDUSTRY',
      '/ ROLE: DESIGN & EDITING',
      '/ STRATEGY: PRODUCT IDENTITY',
      '/ OUTCOME: ELEVATED FINISH',
    ],
    narrativeLead:
      'FULL POST-PRODUCTION EDIT MAINTAINING SAAS PRODUCT IDENTITY WHILE ELEVATING VISUAL PRODUCTION QUALITY.',
    narrativeDetail:
      'STRUCTURED A RHYTHM-DRIVEN CUT, CUSTOM VISUAL OVERLAYS, AND PACING AROUND KEY WORKFLOWS TO PRESERVE BRAND IDENTITY WITH ELEVATED FINISH.',
  },
  v2: {
    tags: [
      '/ FORMAT: 9:16 VERTICAL REEL',
      '/ GENRE: SAAS PRODUCT TOUR',
      '/ ROLE: ASSET MANAGEMENT',
      '/ SYSTEM: CUSTOM UI FRAMES',
      '/ OUTCOME: EFFORTLESS ONBOARDING',
    ],
    narrativeLead:
      'CUSTOM SCREEN-RECORDING UI FRAME WITH CLEAR OVERLAY CAPTIONS FOR INSTANT FEATURE COMPREHENSION.',
    narrativeDetail:
      'BUILT BESPOKE UI CONTAINMENT FRAMES AND PAIRED THEM WITH SEQUENCED CAPTION CALLOUTS FOR FRICTIONLESS VIEWER ONBOARDING WITHIN SECONDS.',
  },
  v3: {
    tags: [
      '/ FORMAT: 9:16 VERTICAL REEL',
      '/ GENRE: EDITORIAL CASE STUDY',
      '/ ROLE: DIRECTION & VOICEOVER',
      '/ CREATIVE: SCRIPT & MOTION',
      '/ OUTCOME: NARRATIVE AUTHORITY',
    ],
    narrativeLead:
      'FULL CREATIVE DIRECTION FROM SCRIPT BREAKDOWN AND VOICEOVER TO RESOURCE SOURCING AND MOTION ANIMATION.',
    narrativeDetail:
      'BROKE DOWN SCRIPT PACING, DIRECTED VOICEOVER DELIVERY, CURATED ARCHIVAL ASSETS, AND ANIMATED SEQUENCES MAKING COMPLEX IDEAS COMPELLING.',
  },
  v4: {
    tags: [
      '/ FORMAT: 9:16 VERTICAL REEL',
      '/ GENRE: MEDICAL & CLINICAL',
      '/ ROLE: CUSTOM GRAPHIC DESIGN',
      '/ ASSETS: VECTOR ILLUSTRATION',
      '/ OUTCOME: DISTINCTIVE IDENTITY',
    ],
    narrativeLead:
      'CUSTOM-DESIGNED VECTOR GRAPHICS BUILT FROM SCRATCH AND ANIMATED FOR CLIENT PRESENTATION.',
    narrativeDetail:
      'DESIGNED TAILORED MEDICAL VECTOR ILLUSTRATIONS FROM SCRATCH AND DIRECTED END-TO-END MOTION SEQUENCES ENGINEERED FOR HEALTHCARE COMMUNICATION.',
  },
  v5: {
    tags: [
      '/ FORMAT: 9:16 VERTICAL REEL',
      '/ GENRE: TRADING & FINANCE',
      '/ ROLE: MOTION DESIGN & EDIT',
      '/ ASSETS: MARKET INFOGRAPHICS',
      '/ OUTCOME: HIGH-RETENTION DATA',
    ],
    narrativeLead:
      'CUSTOM FINANCIAL INFOGRAPHICS AND ANIMATED TRADING MOTION GRAPHICS FOR HIGH-RETENTION ENGAGEMENT.',
    narrativeDetail:
      'HAND-DESIGNED FINANCIAL INFOGRAPHICS AND ANIMATED MARKET DATA SEQUENCES MAKING DENSE FINANCIAL MECHANICS INTUITIVE TO ABSORB.',
  },
};

export function adaptWorkItem(item: WorkItem, index: number): FormattedWorkItem {
  const indexLabel = `00-${index + 1}`;
  const titleUppercase = item.title.toUpperCase();
  const headerLabel = `// ${titleUppercase}`;

  const config = PROJECT_DESCRIPTORS_MAP[item.id] || {
    tags: [
      `/ FORMAT: ${item.format.toUpperCase()}`,
      `/ GENRE: ${item.genre.toUpperCase()}`,
      `/ ROLE: ${item.role.toUpperCase()}`,
      `/ APPROACH: BRAND AUTHORITY`,
      `/ OUTCOME: HIGH IMPACT`,
    ],
    narrativeLead: item.summary.toUpperCase(),
    narrativeDetail: (item.outcome || item.whatIDid || '').toUpperCase(),
  };

  return {
    ...item,
    index,
    indexLabel,
    titleUppercase,
    headerLabel,
    descriptors: config.tags,
    narrativeLead: config.narrativeLead,
    narrativeDetail: config.narrativeDetail,
    problemText: (item.problem || '').toUpperCase(),
    whatIDidText: (item.whatIDid || '').toUpperCase(),
    outcomeText: (item.outcome || '').toUpperCase(),
    roleText: item.role.toUpperCase(),
    approachText: item.approach.toUpperCase(),
    genreText: item.genre.toUpperCase(),
    formatText: item.format.toUpperCase(),
  };
}

export const adaptedPortfolioWork: FormattedWorkItem[] = portfolioWork.map(adaptWorkItem);

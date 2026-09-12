/**
 * Cinematic Vertical Content System Experiment
 * Types & Spatial Constants
 */

export interface ContentMediaConfig {
  type: 'placeholder' | 'video';
  src?: string;
  poster?: string;
  aspectRatio?: string;
  accentWord?: string;
}

export interface ContentSceneData {
  id: string;
  num: string; // '01', '02', '03', '04'
  title: string; // 'UNDERSTAND', 'SHAPE', 'CREATE', 'SYSTEMIZE'
  subtitle: string;
  explanation: string;
  deliverables: string[];
  media: ContentMediaConfig;
  layout: 'video-left' | 'video-right';
  positions: {
    videoLeftDesktop: string; // e.g. '8vw', '54vw'
    videoWidthDesktop: string; // e.g. '38vw'
    textLeftDesktop: string;  // e.g. '62vw', '10vw'
    textWidthDesktop: string;  // e.g. '28vw'
  };
}

// Physical Scene Anchors in Vertical World (in vh units)
// Chapter heights are ~75-80vh, spaced at 95vh intervals
export const CHAPTER_ANCHORS_VH = [0, 95, 190, 285] as const;

// Physical Y positions of chapter center nodes on the continuous spine
export const CHAPTER_NODE_CENTERS_VH = [40, 135, 230, 325] as const;

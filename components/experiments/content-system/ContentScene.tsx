"use client";

import React from 'react';
import type { ContentSceneData } from './types';
import { CHAPTER_ANCHORS_VH } from './types';
import { CinematicVideo } from './CinematicVideo';
import { ChapterInformation } from './ChapterInformation';

interface ContentSceneProps {
  sceneData: ContentSceneData;
  index: number;
  isActive: boolean;
  className?: string;
}

export const ContentScene: React.FC<ContentSceneProps> = ({
  sceneData,
  index,
  isActive,
  className = '',
}) => {
  const topVh = CHAPTER_ANCHORS_VH[index] ?? index * 95;

  return (
    <section
      id={`scene-${sceneData.id}`}
      style={{ top: `${topVh}vh` }}
      aria-label={`Content System Scene ${sceneData.num}: ${sceneData.title}`}
      className={`absolute left-0 w-full h-[80vh] flex flex-col justify-center px-6 sm:px-10 lg:px-0 select-none ${className}`}
    >
      {/* Desktop Spatial Layout: Absolute Viewport Percentage Positioning */}
      <div className="relative w-full h-full hidden lg:flex items-center">
        {/* Cinematic Video Frame (Positioned spatially in the world) */}
        <div
          style={{
            left: sceneData.positions.videoLeftDesktop,
            width: sceneData.positions.videoWidthDesktop,
          }}
          className="absolute top-1/2 -translate-y-1/2 flex items-center"
        >
          <CinematicVideo
            media={sceneData.media}
            num={sceneData.num}
            title={sceneData.title}
            isActive={isActive}
          />
        </div>

        {/* Chapter Information (Positioned spatially in the world) */}
        <div
          style={{
            left: sceneData.positions.textLeftDesktop,
            width: sceneData.positions.textWidthDesktop,
          }}
          className="absolute top-1/2 -translate-y-1/2 flex items-center"
        >
          <ChapterInformation
            num={sceneData.num}
            title={sceneData.title}
            subtitle={sceneData.subtitle}
            explanation={sceneData.explanation}
            deliverables={sceneData.deliverables}
            isActive={isActive}
          />
        </div>
      </div>

      {/* Mobile / Tablet Layout: Stacked in the scene */}
      <div className="flex lg:hidden flex-col gap-8 items-center w-full my-auto">
        <CinematicVideo
          media={sceneData.media}
          num={sceneData.num}
          title={sceneData.title}
          isActive={isActive}
        />
        <ChapterInformation
          num={sceneData.num}
          title={sceneData.title}
          subtitle={sceneData.subtitle}
          explanation={sceneData.explanation}
          deliverables={sceneData.deliverables}
          isActive={isActive}
        />
      </div>
    </section>
  );
};

export default ContentScene;

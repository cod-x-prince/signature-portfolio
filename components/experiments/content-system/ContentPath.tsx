"use client";

import React from 'react';
import { CHAPTER_NODE_CENTERS_VH } from './types';

interface ContentPathProps {
  activeScene: number;
  onSelectScene?: (index: number) => void;
  className?: string;
}

export const ContentPath: React.FC<ContentPathProps> = ({
  activeScene,
  onSelectScene,
  className = '',
}) => {
  const nodes = [
    { num: '01', topVh: CHAPTER_NODE_CENTERS_VH[0] },
    { num: '02', topVh: CHAPTER_NODE_CENTERS_VH[1] },
    { num: '03', topVh: CHAPTER_NODE_CENTERS_VH[2] },
    { num: '04', topVh: CHAPTER_NODE_CENTERS_VH[3] },
  ];

  return (
    <div
      className={`absolute left-[48vw] xl:left-[49vw] top-0 bottom-0 w-24 pointer-events-none hidden lg:block select-none ${className}`}
      aria-label="Physical Vertical Process Path"
    >
      {/* Continuous Vertical Hairline Track Across All 380vh */}
      <div className="absolute top-[10vh] bottom-[10vh] left-1/2 -translate-x-1/2 w-[1px] bg-gradient-to-b from-transparent via-line-dark/40 to-transparent" />

      {/* Physical Scene Nodes Spatially Anchored Along the Vertical Path */}
      {nodes.map((node, idx) => {
        const isActive = idx === activeScene;
        const isPassed = idx < activeScene;

        return (
          <div
            key={node.num}
            style={{ top: `${node.topVh}vh` }}
            className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center pointer-events-auto"
          >
            <button
              type="button"
              onClick={() => onSelectScene?.(idx)}
              aria-label={`Navigate Camera to Scene ${node.num}`}
              aria-current={isActive ? 'step' : undefined}
              data-cursor="click"
              className="group relative z-10 flex items-center justify-center p-2 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#8C8D45] rounded-full"
            >
              {/* Node Point */}
              <div className="relative flex items-center justify-center w-4 h-4">
                {isActive ? (
                  /* Active Node: Precision Accent Core */
                  <>
                    <div className="absolute inset-0 rounded-full border border-[#8C8D45] bg-[#161616] transition-all duration-300" />
                    <div className="absolute -inset-1 rounded-full border border-[#8C8D45]/30 animate-ping opacity-25" />
                    <div className="relative z-10 w-1.5 h-1.5 rounded-full bg-[#8C8D45] shadow-[0_0_8px_rgba(140,141,69,0.7)]" />
                  </>
                ) : (
                  /* Inactive Node: Restrained Minimal Dot */
                  <div
                    className={`w-1.5 h-1.5 rounded-full border transition-all duration-300 ${
                      isPassed
                        ? 'border-line-dark/70 bg-off-white/25'
                        : 'border-line-dark/40 bg-[#151515] group-hover:border-off-white/40 group-hover:bg-off-white/30'
                    }`}
                  />
                )}
              </div>
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ContentPath;

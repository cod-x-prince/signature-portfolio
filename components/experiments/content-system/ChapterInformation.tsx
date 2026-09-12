"use client";

import React from 'react';

interface ChapterInformationProps {
  num: string;
  title: string;
  subtitle: string;
  explanation: string;
  deliverables: string[];
  isActive: boolean;
  className?: string;
}

export const ChapterInformation: React.FC<ChapterInformationProps> = ({
  num,
  title,
  subtitle,
  explanation,
  deliverables,
  isActive,
  className = '',
}) => {
  return (
    <div
      className={`relative w-full flex flex-col justify-center select-none ${className}`}
      aria-label={`Editorial Information for Scene ${num}: ${title}`}
    >
      <div className="space-y-5 sm:space-y-6 w-full">
        {/* Step Tag Anchor */}
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em]">
          <span className="text-[#8C8D45] font-semibold">0{num}</span>
          <span className="w-5 h-[1px] bg-off-white/20" />
          <span className="text-off-white/50">{title}</span>
        </div>

        {/* Large Editorial Headline & Premise */}
        <div className="space-y-2.5">
          <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-off-white leading-[1.05]">
            {title}
          </h3>
          <p className="font-serif italic font-normal text-lg sm:text-xl lg:text-2xl text-off-white/85 leading-snug pt-0.5">
            "{subtitle}"
          </p>
        </div>

        {/* Subordinate Narrative Body */}
        <p className="font-sans text-sm sm:text-base text-off-white/70 leading-relaxed max-w-lg pt-0.5">
          {explanation}
        </p>

        {/* Clean Editorial Deliverables / Outcomes */}
        {deliverables && deliverables.length > 0 && (
          <div className="pt-5 border-t border-off-white/[0.08]">
            <div className="flex flex-col gap-2">
              {deliverables.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 font-mono text-xs text-off-white/45 tracking-wider uppercase"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8C8D45]/70 flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChapterInformation;

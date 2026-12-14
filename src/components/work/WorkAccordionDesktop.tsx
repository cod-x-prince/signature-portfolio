"use client";

import React from "react";
import type { FormattedWorkItem } from "./workAdapter";
import type { UseWorkAccordionReturn } from "./useWorkAccordion";
import { WorkColumn } from "./WorkColumn";

interface WorkAccordionDesktopProps {
  items: FormattedWorkItem[];
  controller: UseWorkAccordionReturn;
  shouldReduceMotion: boolean;
}

export const WorkAccordionDesktop: React.FC<WorkAccordionDesktopProps> = ({
  items,
  controller,
  shouldReduceMotion,
}) => {
  const {
    activeIndex,
    mediaIndex,
    desiredPlayback,
    mediaRequestId,
    userGestureUnlocked,
    isSectionInView,
    onColumnPointerEnter,
    onColumnPointerLeave,
    onContainerPointerLeave,
    onColumnKeyDown,
    onColumnFocus,
    onColumnClick,
  } = controller;

  const hasAnyActive = activeIndex !== null;

  return (
    <div
      role="region"
      aria-label="Selected Work Exhibition"
      className="relative flex flex-row items-stretch w-full mx-auto border-y border-[rgba(21,21,21,0.16)] bg-transparent overflow-hidden select-none shadow-[0_24px_64px_rgba(0,0,0,0.06)]"
      style={{
        minHeight: "clamp(500px, 74vh, 860px)",
        height: "clamp(500px, 76vh, 860px)",
      }}
      onPointerLeave={onContainerPointerLeave}
    >
      {items.map((item, index) => (
        <WorkColumn
          key={item.id}
          item={item}
          index={index}
          isActive={activeIndex === index}
          hasAnyActive={hasAnyActive}
          isVideoMounted={isSectionInView && mediaIndex === index}
          mediaRequestId={mediaRequestId}
          desiredPlayback={desiredPlayback}
          userGestureUnlocked={userGestureUnlocked}
          shouldReduceMotion={shouldReduceMotion}
          onPointerEnter={onColumnPointerEnter}
          onPointerLeave={onColumnPointerLeave}
          onKeyDown={onColumnKeyDown}
          onFocus={onColumnFocus}
          onClick={onColumnClick}
        />
      ))}
    </div>
  );
};

export default WorkAccordionDesktop;

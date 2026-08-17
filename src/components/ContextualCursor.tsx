import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export const ContextualCursor: React.FC = () => {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [label, setLabel] = useState<string>('');
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isCoarse, setIsCoarse] = useState<boolean>(true);

  useEffect(() => {
    // Check coarse pointer / touch capability at initialization
    const coarseQuery = window.matchMedia('(pointer: coarse)');
    const hasCoarsePointer = coarseQuery.matches || 'ontouchstart' in window;
    setIsCoarse(hasCoarsePointer);

    if (hasCoarsePointer) return; // Do not attach pointer tracking listeners on coarse pointers

    const onMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      if (!isVisible) setIsVisible(true);

      const target = e.target as HTMLElement | null;
      const cursorTarget = target?.closest('[data-cursor]') as HTMLElement | null;
      if (cursorTarget) {
        setLabel(cursorTarget.getAttribute('data-cursor') || '');
      } else {
        setLabel('');
      }
    };

    const onMouseLeave = () => setIsVisible(false);

    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [isVisible]);

  if (isCoarse || !isVisible) {
    return null;
  }

  return (
    <motion.div
      className="pointer-events-none fixed left-0 top-0 z-50 mix-blend-difference"
      animate={{
        x: position.x - (label ? 36 : 8),
        y: position.y - (label ? 16 : 8),
      }}
      transition={{ type: 'spring', damping: 28, stiffness: 350, mass: 0.5 }}
    >
      {label ? (
        <div className="flex items-center justify-center rounded-full border border-off-white/40 bg-charcoal/90 px-3.5 py-1.5 font-sans text-[11px] font-semibold tracking-wider text-off-white shadow-xl backdrop-blur-md">
          {label.toUpperCase()}
        </div>
      ) : (
        <div className="h-4 w-4 rounded-full border border-off-white/60 bg-off-white/20" />
      )}
    </motion.div>
  );
};

import React from 'react';
import { FourRInteractiveObject } from '../components/FourRInteractiveObject';
import { ContactResolution } from '../components/ContactResolution';

export const MethodPage: React.FC = () => {
  return (
    <div className="w-full pt-20">
      <div className="bg-charcoal px-6 py-12 md:px-16 border-b border-line-dark">
        <div className="mx-auto max-w-7xl">
          <span className="font-sans text-xs uppercase tracking-[0.25em] text-off-white/40 block font-mono mb-2">
            ROUTE // /METHOD
          </span>
          <h1 className="font-display text-4xl font-bold tracking-tight text-off-white md:text-6xl">
            The 4R Method
          </h1>
          <p className="font-serif italic text-lg text-off-white/80 mt-3 max-w-2xl">
            Reveal → Refine → Represent → Repeat: A simple system for turning ideas into communication that feels like you.
          </p>
        </div>
      </div>
      <FourRInteractiveObject />
      <ContactResolution />
    </div>
  );
};

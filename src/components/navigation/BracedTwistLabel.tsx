"use client";

import React from 'react';

interface BracedTwistLabelProps {
  label: string;
}

/**
 * Splits a navigation label into per-character 3D twist spans exposing both
 * forward (`--char-idx`) and reverse (`--char-reverse-idx`) stagger indices.
 */
export const BracedTwistLabel: React.FC<BracedTwistLabelProps> = ({ label }) => {
  const chars = label.split('');
  const lastIdx = chars.length - 1;

  return (
    <span className="editorial-nav-word" aria-hidden="true">
      {chars.map((char, charIdx) => (
        <span
          key={`${charIdx}-${char}`}
          className="editorial-nav-char"
          style={
            {
              '--char-idx': charIdx,
              '--char-reverse-idx': lastIdx - charIdx,
            } as React.CSSProperties
          }
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
};

export default BracedTwistLabel;

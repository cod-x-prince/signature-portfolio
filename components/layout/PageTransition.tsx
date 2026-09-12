"use client";

import React from 'react';

interface PageTransitionProps {
  children: React.ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ children }) => {
  return <div className="w-full relative">{children}</div>;
};

export default PageTransition;

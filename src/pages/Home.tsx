import React from 'react';
import { PersonalBridge } from '../components/PersonalBridge';
import { WorkPreview } from '../components/WorkPreview';
import { FourRInteractiveObject } from '../components/FourRInteractiveObject';
import { ContactResolution } from '../components/ContactResolution';

interface HomeProps {
  isSiteEntered?: boolean;
  isLoaderFinished?: boolean;
}

export const Home: React.FC<HomeProps> = ({ isSiteEntered = false, isLoaderFinished = false }) => {
  // If loader is already finished or bypassed, reveal immediately (direct route / reload after intro).
  // Otherwise during intro handoff, reveal strictly when Framer Motion showreel exit completes (isSiteEntered).
  const isPersonalBridgeRevealed = isLoaderFinished ? true : isSiteEntered;

  return (
    <div className="w-full">
      <PersonalBridge isRevealed={isPersonalBridgeRevealed} />
      <WorkPreview />
      <FourRInteractiveObject />
      <ContactResolution />
    </div>
  );
};

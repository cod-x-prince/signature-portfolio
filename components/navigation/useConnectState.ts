"use client";

import { useState, useEffect } from 'react';

const CONNECT_STATE_EVENT = 'parmbeer-connect-state-change';

export const notifyConnectState = (isOpen: boolean) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(CONNECT_STATE_EVENT, { detail: { isOpen } })
    );
  }
};

export const useConnectState = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStateChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ isOpen: boolean }>;
      if (customEvent.detail && typeof customEvent.detail.isOpen === 'boolean') {
        setIsOpen(customEvent.detail.isOpen);
      }
    };

    window.addEventListener(CONNECT_STATE_EVENT, handleStateChange);
    return () => window.removeEventListener(CONNECT_STATE_EVENT, handleStateChange);
  }, []);

  return { isOpen };
};

export default useConnectState;

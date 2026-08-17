import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useLocation } from 'react-router-dom';

interface PageTransitionProps {
  children: React.ReactNode;
}

const routeOrder = ['/', '/work', '/method', '/about', '/contact'];

export const PageTransition: React.FC<PageTransitionProps> = ({ children }) => {
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();

  const currentIndex = routeOrder.indexOf(location.pathname);
  const isContact = location.pathname === '/contact';
  const isFromMenu = (location.state as { fromMenu?: boolean })?.fromMenu === true;

  if (shouldReduceMotion) {
    return <div className="w-full">{children}</div>;
  }

  // During menu-initiated navigation, the destination page is visually static from the moment it mounts;
  // only the menu overlay surface moves (1.1s slide-up). Suppress all secondary motion.
  if (isFromMenu) {
    return <div className="w-full">{children}</div>;
  }

  // Normal in-page route transition (directional spatial slide)
  return (
    <motion.div
      key={location.pathname}
      initial={{
        opacity: 0,
        x: currentIndex > 0 ? 28 : -28,
        y: isContact ? 0 : 8,
      }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, x: currentIndex > 0 ? -28 : 28 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
};

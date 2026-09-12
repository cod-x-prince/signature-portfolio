"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';

export const BrandSignature: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (pathname === '/') {
      const introEl = document.getElementById('intro');
      if (introEl) {
        scrollTo(introEl, { duration: 1.2 });
      } else {
        scrollTo(0, { duration: 1.2 });
      }
      history.pushState(null, '', '/#intro');
    } else {
      router.push('/#intro');
    }
  };

  return (
    <motion.div
      initial={shouldReduceMotion ? { y: 0, opacity: 1 } : { y: -10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
      style={{
        mixBlendMode: 'difference',
      }}
      className="fixed top-6 left-6 sm:left-8 lg:left-1/2 lg:-translate-x-1/2 z-40 pointer-events-auto select-none"
    >
      <Link
        href="/#intro"
        onClick={handleClick}
        data-cursor="home"
        aria-label="Parmbeer Singh — Return to top"
        className="group relative inline-block font-sans text-xs sm:text-[12px] tracking-[0.28em] font-medium text-white hover:text-white transition-all uppercase whitespace-nowrap outline-none focus-visible:ring-1 focus-visible:ring-white/40 rounded px-2 py-1 cursor-pointer"
      >
        <span>PARMBEER SINGH</span>
        {/* Subtle understated hover underline response */}
        <span className="absolute bottom-0 left-2 right-2 h-px bg-white/0 transition-all duration-300 group-hover:bg-white/50" />
      </Link>
    </motion.div>
  );
};

export default BrandSignature;

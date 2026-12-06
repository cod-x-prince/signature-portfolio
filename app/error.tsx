'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';

/**
 * Route-segment React error boundary (Next.js 16 `{ error, retry }` signature).
 * Renders a generic editorial recovery panel without leaking internal stack details.
 */
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.error('[App ErrorBoundary]', error);
    }
  }, [error]);

  return (
    <main className="min-h-screen w-full bg-[#111111] text-[#F1EEE7] flex flex-col items-center justify-center px-6 py-16 text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#F1EEE7]/55 mb-4">
        Something Interrupted Render
      </p>
      <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight mb-4">
        Unable to display this view
      </h1>
      <p className="font-sans text-sm sm:text-base text-[#F1EEE7]/70 max-w-[44ch] mb-8">
        An unexpected client exception occurred. You can retry rendering or return to the main
        exhibition.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => retry()}
          className="px-6 py-2.5 rounded-full bg-[#F1EEE7] text-[#111111] font-sans font-semibold text-xs sm:text-sm hover:bg-[#FF8B4D] transition-colors cursor-pointer"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="px-6 py-2.5 rounded-full border border-white/20 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F1EEE7]/80 hover:border-white/50 hover:text-[#F1EEE7] transition-colors"
        >
          Return Home
        </Link>
      </div>
    </main>
  );
}

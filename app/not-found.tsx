import Link from 'next/link';

/** Custom 404 page aligned with the portfolio dark charcoal editorial palette. */
export default function NotFound() {
  return (
    <main className="min-h-screen w-full bg-[#111111] text-[#F1EEE7] flex flex-col items-center justify-center px-6 py-16 text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF8B4D] mb-4">
        Error 404
      </p>
      <h1 className="font-display font-bold text-4xl sm:text-6xl tracking-tight mb-4">
        Page Not Found
      </h1>
      <p className="font-sans text-sm sm:text-base text-[#F1EEE7]/70 max-w-[42ch] mb-8">
        The requested route does not exist inside this portfolio archive.
      </p>
      <Link
        href="/"
        className="px-6 py-2.5 rounded-full bg-[#F1EEE7] text-[#111111] font-sans font-semibold text-xs sm:text-sm hover:bg-[#FF8B4D] transition-colors"
      >
        Back to Portfolio
      </Link>
    </main>
  );
}

import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-charcoal px-6 text-center text-off-white">
      <span className="font-mono text-xs uppercase tracking-[0.25em] text-off-white/40 mb-4">
        ERROR // 404
      </span>
      <h1 className="font-display text-4xl font-bold tracking-tight md:text-6xl">
        Page Not Found
      </h1>
      <p className="mt-4 font-serif italic text-lg text-off-white/80 max-w-md">
        The requested editorial artifact does not exist or has moved.
      </p>
      <div className="mt-8">
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-full border border-off-white/30 bg-transparent px-8 py-3.5 font-sans text-xs uppercase tracking-widest text-off-white transition-all hover:border-off-white hover:bg-charcoal-soft cursor-pointer"
        >
          Return to Home →
        </Link>
      </div>
    </div>
  );
}

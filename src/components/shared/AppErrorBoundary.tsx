import React from 'react';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

/**
 * Client React error boundary preserving the Next.js error recovery panel.
 */
export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    if (import.meta.env.DEV) {
      console.error('[App ErrorBoundary]', error);
    }
  }

  render() {
    if (this.state.hasError) {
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
              onClick={() => this.setState({ hasError: false })}
              className="px-6 py-2.5 rounded-full bg-[#F1EEE7] text-[#111111] font-sans font-semibold text-xs sm:text-sm hover:bg-[#FF8B4D] transition-colors cursor-pointer"
            >
              Try Again
            </button>
            <a
              href="/"
              className="px-6 py-2.5 rounded-full border border-white/20 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F1EEE7]/80 hover:border-white/50 hover:text-[#F1EEE7] transition-colors"
            >
              Return Home
            </a>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

export default AppErrorBoundary;

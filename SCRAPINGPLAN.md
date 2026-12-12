# Static Portfolio Metadata for Importers

## Problem and approach

The portfolio is rendered by a client-hydrated React app mounted from an Astro static route. `AppEntry` currently omits `PortfolioHome` from initial rendering until the intro handoff, and work descriptions/poster media are only rendered in expanded states. Update the render structure so the portfolio and complete project metadata are present in Astro's generated HTML while preserving the intro overlay, handoff animation, and current gallery appearance. Add production Open Graph and Twitter metadata, then verify the built HTML directly.

## Implementation steps

1. Keep `PortfolioHome` mounted in `AppEntry` from initial render. Keep it visually hidden and non-interactive before handoff, then run the existing fixed-position curtain transition on the same phase change.
2. Ensure each project has a server-rendered title, description/summary, and a `<img src alt>` poster in `WorkSection`'s initial markup. Use `sr-only` styling so the resting gallery remains visually unchanged. Confirm browser-only APIs stay within effects or guarded execution.
3. Configure Astro's `site` as `https://parmbeersingh.vercel.app` and add Open Graph title, description, type, canonical production URL and absolute poster image, plus Twitter large-image card metadata in `BaseLayout.astro`.
4. Run typecheck and Astro build; inspect `dist/index.html` for every project's title, description, poster URL and image alt, and run browser integration coverage if Chrome is available to verify the intro/handoff and gallery remain intact.

## Notes

- Production URL: `https://parmbeersingh.vercel.app`.
- `WorkSection` already runs `window.matchMedia` and `IntersectionObserver` inside `useEffect` with guards. `PortfolioHome` uses browser APIs in event handlers, not during render.
- The worktree already contains unrelated user changes in `.gitignore` and `.github/`; leave them intact.

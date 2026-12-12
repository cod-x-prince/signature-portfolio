# Repository Instructions

## Project overview

This is an Astro 7 static portfolio for Parmbeer Singh. Astro renders a single React application entry in `src/pages/index.astro`; React owns the interactive portfolio experience and is hydrated with `client:load`.

- `astro.config.mjs` sets static output, enables `@astrojs/react`, aliases `@` to `src/`, and controls Vite/Rolldown chunk splitting for Three.js and Framer Motion.
- `src/components/AppEntry.tsx` owns the top-level experience state: intro/showreel, handoff curtain, and active homepage.
- `src/components/PortfolioHome.tsx` composes the main sections: hero, HELLO identity sheet, selected work, verified proof, navigation, and footer.
- `src/content/` contains the portfolio's profile, navigation, work, and client-proof data. Keep editable portfolio copy and media metadata in these modules rather than duplicating it in components.
- `src/components/work/workAdapter.ts` transforms raw `portfolioWork` entries into the uppercase editorial fields used by the desktop/mobile work galleries.
- `public/` contains all runtime media and 3D assets. Refer to these with root-relative URLs such as `/showreel.mp4`, `/models/iphone_14_pro.glb`, and `/media/delivery/v2-1080p.mp4`.
- `vercel.json` defines security headers and cache policies for public assets. Keep CSP and asset paths in mind when adding scripts, media, fonts, or 3D resources.

## Build and validation

Install and run locally:

```bash
npm install
npm run dev
```

Available scripts:

```bash
npm run dev        # Astro development server
npm run build      # Static production build into dist/
npm run preview    # Preview the built dist/ output
npm run start      # Alias for astro preview
npm run lint       # ESLint across the repository
npm run typecheck  # astro check plus tsc --noEmit
npm test           # Build and run the custom Chromium integration suite
```

Recommended focused validation:

```bash
npx eslint path/to/file.tsx
npx astro check path/to/file.astro
npm run typecheck
npm run build
```

There is no unit-test framework or runner-level filter for individual integration assertions. `tests/runner.cjs` runs the complete production-browser suite. The suite builds automatically unless `SKIP_BUILD=1` is set:

```bash
SKIP_BUILD=1 npm test
TEST_PORT=3457 npm test
CHROME_PATH="C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" npm test
```

`TEST_PORT` defaults to `3456`. The test server expects Chrome/Chromium; set `CHROME_PATH` if Chrome is outside the runner's built-in candidate paths. Browser captures are written under `tests/screenshots/` and are ignored by Git.

The current lint baseline has existing React hook and unused-variable findings in `HelloAboutPanel.tsx`, `ProofClientCard.tsx`, and `ConnectWithMe.tsx`; do not silently treat a nonzero lint result as a passing check.

## Architecture and runtime behavior

- `src/pages/index.astro` is the route entry and mounts `AppEntry` with `client:load`. Keep document-level HTML/metadata changes in `src/layouts/BaseLayout.astro`.
- The intro flow uses an explicit state machine in `src/lib/intro-state.ts` and is implemented in `src/components/intro/IntroExperience.tsx`. Handoff from the intro to the homepage is coordinated by custom events and `AppEntry` phase transitions.
- `SmoothScrollProvider` is mounted around the homepage and provides custom wheel inertia, section snapping, and imperative `scrollTo` behavior. Use `useSmoothScroll()` for navigation that must participate in that system instead of bypassing it with ad hoc scrolling.
- Desktop and mobile implementations are separate in several areas (hero intersection, work accordion, proof stage, and navigation). Preserve the corresponding breakpoint behavior, especially the 1024px desktop threshold used by the work and proof sections.
- The work section uses IntersectionObserver to pause/suspend offscreen media and switches between desktop columns and the mobile accordion at 1024px.
- The verified-proof section uses a scroll runway to synchronize client profile cards with the lazy-loaded Three.js iPhone model. Changes to profile count or profile progress need to account for this scroll calculation.
- 3D and WebGL components are lazy-loaded or deferred until client/handoff conditions are met to avoid blocking initial rendering.
- Reduced-motion behavior is intentionally explicit: `useReducedMotion()` reads URL overrides (`reduced=true`, `motion=reduced`, `reduced=false`, or `motion=full`) and defaults to normal motion otherwise. Preserve this behavior rather than automatically replacing it with the host OS preference.

## Styling and component conventions

- Use Tailwind utilities plus the shared tokens in `src/styles/globals.css` and `tailwind.config.ts`. Main palettes are charcoal (`#111111`) and off-white (`#F1EEE7`), with Clash Display, Satoshi, and Playfair Display font variables.
- Self-hosted fonts live in `public/fonts/`; font-face declarations live in `src/styles/globals.css`. BaseLayout imports Playfair Display through `@fontsource`.
- Import application modules with the `@/` alias, for example `@/components/...`, `@/content/...`, and `@/hooks/...`.
- React components that rely on browser APIs should preserve hydration safety: use `useIsClient` or `useSyncExternalStore` patterns rather than rendering client-only state during server hydration.
- Components have many `id`, `data-testid`, `aria-*`, and `data-*` hooks consumed by `tests/runner.cjs`. Retain existing IDs and test attributes unless the browser suite is updated in the same change.
- Custom DOM events coordinate cross-component UI where a shared state context would be disproportionate, notably `hero-handoff-complete`, `open-hello-sheet`, and `who-sheet-state-change`. Reuse the existing event names when extending those flows.

# PARMBEER SINGH — Editorial Creative Direction Portfolio

Production web application for **Parmbeer Singh** (`parmbeeredits.com`), featuring a signature-reveal showreel intro, an interactive WebGL + Venn-diagram hero, a bounded pull-down identity drawer (`HELLO`), a 5-column Selected Work exhibition, a scroll-synchronized 3D iPhone client-proof stage, and a center-outward editorial typography footer.

---

## Tech Stack

- **Framework:** Astro (`output: 'static'`) + React `18.3.1` (`@astrojs/react`) + TypeScript (`strict: true`)
- **Styling & Typography:** Tailwind CSS `3.4` + self-hosted `Clash Display`, `Satoshi` (`@font-face` from `public/fonts/*.woff2`), and `@fontsource/playfair-display`
- **Motion & Smooth Scrolling:** Framer Motion `11` + custom damped RAF scroll physics & rest-only section alignment (`SmoothScrollProvider`)
- **3D & WebGL:** Three.js `0.187.0` (`GLTFLoader`, `DRACOLoader`, `MeshoptDecoder`, `RoomEnvironment`, `THREE.Timer`) and `ogl` (`PatternWaves`)
- **Deployment & Verification:** Vercel (`vercel.json` CSP & cache headers), ESLint (`typescript-eslint` + `eslint-plugin-astro` + `react-hooks`), `astro check`, TypeScript (`tsc --noEmit`), and headless Chromium integration tests (`tests/runner.cjs`)

---

## Experience Flow & DOM Anchors

1. **Intro & Showreel Handoff (`IntroExperience`)**
   - Fullscreen SVG calligraphic signature reveal (`SignatureReveal`) over a pre-mounted showreel layer (`ShowreelLayer`, `/showreel.mp4`).
   - Clicking **TAP ANYWHERE TO ENTER** unmutes and transitions smoothly upward; **Skip Intro** hands off directly into `PortfolioHome`.
2. **Section 01 — YOU × ME Hero & Bounded HELLO Drawer (`#hero-you-me`, `#intro`)**
   - Animated SVG Venn diagram (`YouMeHero`, `YouMeIntersectionDesktop`, `YouMeIntersectionMobile`) converging onto `VISIBILITY`, `TRUST`, and `SALES` over a dynamically loaded WebGL field (`PatternWaves`).
   - Sticky top **HELLO** optical glass notch (`WhoHelloIdentitySheet`) pulls down the 70svh off-white bio/services panel (`HelloAboutPanel`) and is bounded strictly inside `#hero-you-me` so it never overlaps Section 02.
   - Bottom hero action button (`DISCOVER WHO I AM ↑`) opens the drawer programmatically on click.
3. **Section 02 — Selected Work (`#work`)**
   - Editorial exhibition displaying 5 projects (`WorkSection`): horizontal 5-column hover/focus accordion on desktop (`WorkAccordionDesktop`) and vertical expandable accordion on mobile (`WorkAccordionMobile`), with `preload="metadata"` 9:16 previews (`WorkMediaPreview`).
4. **Section 03 — Verified Proof & Method (`#how-i-work`, alias `#method`)**
   - Sticky split stage pairing a dynamically loaded 3D iPhone 14 Pro model (`IPhoneShowcase3D` with crisp CanvasTexture Instagram feed & `THREE.Timer` lighting/float) with discrete scroll-synchronized proof cards (`VerifiedProofSection`, `ProofClientCard`).
5. **Typography Footer (`#contact`)**
   - Edge-to-edge fitted `PARMBEER` Clash Display wordmark (`TypographyFooter`) whose glyphs rise symmetrically from center outward on scroll.

---

## Directory & File Guide

```text
├── astro.config.mjs                    # Astro static output + @astrojs/react + Vite `@/` alias
├── vercel.json                         # Vercel CSP, security headers & static asset Cache-Control rules
├── src/
│   ├── layouts/
│   │   └── BaseLayout.astro            # Root HTML shell, metadata & self-hosted Playfair Display import
│   ├── pages/
│   │   ├── index.astro                 # Main entry route mounting `<AppEntry client:load />`
│   │   └── 404.astro                   # Custom editorial 404 page
│   ├── styles/
│   │   └── globals.css                 # Tailwind base, self-hosted Clash Display/Satoshi `@font-face` & tokens
│   ├── components/
│   │   ├── AppEntry.tsx                # Client shell orchestrating ErrorBoundary, MotionConfig, Intro & PortfolioHome
│   │   ├── PortfolioHome.tsx           # Top-level homepage composition & section transition wrappers
│   ├── backgrounds/
│   │   └── PatternWaves.tsx            # Interactive OGL halftone wave shader background
│   ├── footer/
│   │   └── TypographyFooter.tsx        # Probe-measured edge-to-edge PARMBEER wordmark footer
│   ├── hello/
│   │   ├── HelloAboutPanel.tsx         # 3-column bento layout (portrait, bio, services/experience, connect links)
│   │   ├── LiquidGlassNotch.tsx        # SDF capsule normal-map SVG refraction trigger (HELLO / CLOSE)
│   │   ├── MultilingualGreetingWipe.tsx# Animated 60-language greeting wipe header
│   │   └── WhoHelloIdentitySheet.tsx   # Sticky 70svh drawer state machine, wheel/touch-to-close & Escape handler
│   ├── hero/
│   │   ├── YouMeHero.tsx               # Hero orchestration, animation cycle & dynamic PatternWaves mount
│   │   ├── YouMeHero.module.css        # Hero Venn typography, canvas layout & responsive rules
│   │   ├── YouMeIntersectionDesktop.tsx# 1360x760 desktop Venn SVG geometry
│   │   ├── YouMeIntersectionMobile.tsx # 520x640 mobile Venn SVG geometry
│   │   ├── YouMeIntersectionShared.tsx # Shared outcome reveal SVG helper (VISIBILITY / TRUST / SALES)
│   │   └── types.ts                    # Hero narrative arrays & AnimationPhase types
│   ├── intro/
│   │   ├── AudioRecoveryModal.tsx      # Fallback dialog if browser blocks unmuted playback
│   │   ├── EnterPrompt.tsx             # Accessible "TAP ANYWHERE TO ENTER" cue
│   │   ├── IntroExperience.tsx         # Intro state machine, scroll lock & showreel handoff
│   │   ├── ShowreelLayer.tsx           # Background showreel <video> layer
│   │   ├── SignatureReveal.tsx         # Calligraphic SVG stroke reveal
│   │   └── SkipIntroButton.tsx         # Skip button during showreel playback
│   ├── navigation/
│   │   ├── ConnectWithMe.tsx           # Quick-connect portal modal (Cal.com + inquiry draft)
│   │   ├── EditorialLineNavigation.css # Surface-aware right-rail styling
│   │   ├── EditorialLineNavigation.tsx # Desktop floating right-rail nav with RAF proximity shift
│   │   ├── useActiveSection.ts         # Viewport reading-line tracker for active nav index
│   │   └── useConnectState.ts          # Window event bus syncing modal open state
│   ├── proof/
│   │   ├── IPhoneShowcase3D.tsx        # Three.js WebGL iPhone GLB viewer, Draco decoder & CanvasTexture reel
│   │   ├── ProofClientCard.tsx         # Desktop/mobile verified metric readout card & reel links
│   │   └── VerifiedProofSection.tsx    # Scroll runway controller (1-scroll-per-profile discrete stepping)
│   ├── providers/
│   │   └── SmoothScrollProvider.tsx    # Damped desktop wheel inertia + rest-only <=2% section alignment
│   │   └── shared/
│   │       ├── AppErrorBoundary.tsx    # Client React ErrorBoundary recovery view
│   │       ├── LiquidEditorialCta.tsx  # SVG wave-fill interactive CTA pill
│   │   ├── LiquidEditorialCta.module.css
│   │   └── WorkEditorialDivider.tsx    # Shared hairline section divider (Selected Work / Verified Proof)
│   ├── transitions/
│   │   └── SectionTransition.tsx       # Section entrance wrapper (clears CSS transforms for sticky children)
│   └── work/
│       ├── WorkAccordionDesktop.tsx    # Desktop 5-column horizontal exhibition stage
│       ├── WorkAccordionMobile.tsx     # Mobile vertical accordion list
│       ├── WorkColumn.tsx              # Single expandable exhibition column
│       ├── WorkExpandedContent.tsx     # Metadata descriptors, narrative, problem/outcome grid & preview frame
│       ├── WorkMediaPreview.tsx        # Play/pause video controller with abort-safe playback & cleanup
│       ├── WorkSection.tsx             # Selected Work section orchestrator & viewport observer
│       ├── useWorkAccordion.ts         # Exclusive index state machine, debounced hover & gesture unlock
│       └── workAdapter.ts              # Normalizes raw project items into Work UI props
├── content/
│   ├── navigation.ts                   # Right-rail section items (`editorialNavItems`)
│   ├── results.ts                      # Verified Proof client profiles (`clientProofProfiles`)
│   ├── site.ts                         # Personal bio, greetings, services, experience & contact URLs
│   └── work.ts                         # Selected Work project entries (`portfolioWork`)
├── hooks/
│   ├── useIsClient.ts                  # Hydration-safe `useSyncExternalStore` client check
│   └── useReducedMotion.ts             # Live `prefers-reduced-motion` hook + URL testing overrides
├── lib/
│   ├── intro-state.ts                  # Intro phase types, shared `EASE_SHUTTER` curve & default timings
│   ├── media-config.ts                 # Default showreel & poster asset paths
│   └── scroll-utils.ts                 # Shared `normalizeWheelDeltaY` & `isDocumentScrollLocked` helpers
├── public/
│   ├── assets/delivery/p1.webp         # Founder portrait inside HELLO drawer
│   ├── draco/                          # Self-hosted Google Draco WASM decoder
│   ├── fonts/                          # Self-hosted Clash Display & Satoshi `.woff2` files
│   ├── media/delivery/                 # Selected Work 1080p previews (`v-1080p.mp4` .. `v4-1080p.mp4`, `/v5.mp4`)
│   ├── media/proof/                    # Verified client Instagram profile screenshots
│   └── models/iphone_14_pro.glb        # Draco-compressed 3D iPhone model
└── tests/
    └── runner.cjs                      # Headless Chrome production E2E verification suite
```

---

## Content Customization

All editorial copy, projects, client stats, and contact channels live in `content/`:

- **Identity & Contact (`content/site.ts`):** Update `founderProfile` (60-language greetings, bio paragraphs, services, experience rows, portrait URL) and `siteConfig` (Cal.com URL, Instagram handle, WhatsApp number, email).
- **Selected Work (`content/work.ts`):** Edit `portfolioWork` (titles, client roles, deliverables, video/poster paths, narrative metadata).
- **Verified Proof (`content/results.ts`):** Update `clientProofProfiles` (metrics, Instagram handles, verified reel links, phone screen images).
- **Navigation Rail (`content/navigation.ts`):** Adjust `editorialNavItems` labels and target `#section` IDs.

---

## Key Architecture & Scroll Invariants

1. **Sticky Ancestor Transform Rule:** In CSS, any `transform` (`translateY(0px)`) on an ancestor breaks `position: sticky`. `SectionTransition.tsx` explicitly uses `transformTemplate={(_, generated) => (generated === 'translateY(0px)' ? 'none' : generated)}` so sticky containers inside sections (`VerifiedProofSection`) remain pinned.
2. **HELLO Drawer Containment:** `#hero-you-me` uses `overflow-clip` (`PortfolioHome.tsx`) so `#hello-identity-sheet` stays strictly inside Section 01 and scrolls out cleanly above `#work` with zero overlap.
3. **Root Non-Static Rule for Framer Motion:** `app/globals.css` sets `position: relative` on `html` so Framer Motion `useScroll({ target })` computes accurate document scroll offsets with zero warnings.
4. **Desktop Smooth Scroll & Rest-Only Micro-Align (`SmoothScrollProvider.tsx`):** Intercepts desktop wheel ticks with exponential damping and applies a soft underdamped spring nudge only when the page rests idle (`500ms`) within `<= 2%` (`MAGNET_THRESHOLD_RATIO`) of `#hero-you-me`, `#work`, or `#how-i-work`.

---

## Security & Performance Configuration

- **Headers & Strict CSP (`vercel.json`):** Sends `Content-Security-Policy` (`default-src 'self'`, `'wasm-unsafe-eval'` for Draco WASM, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'self'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Strict-Transport-Security`, `Referrer-Policy`, `Permissions-Policy`, and `Cross-Origin-Opener-Policy`.
- **Self-Hosted Fonts (`src/styles/globals.css`, `src/layouts/BaseLayout.astro`):** Serves `Clash Display`, `Satoshi`, and `Playfair Display` directly from local bundles (zero third-party font stylesheets or runtime font tracking).
- **Dynamic Code-Splitting:** Heavy WebGL modules (`IPhoneShowcase3D`, `PatternWaves`) load via `React.lazy` + client-only guards (`useIsClient`) to keep initial hydration lean and SSR-safe.
- **Asset Caching (`vercel.json`):** Long-lived `Cache-Control` rules on `/models/*`, `/draco/*`, `/media/*`, `/assets/*`, `/fonts/*`, showreel, and posters.

---

## Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Astro development server on `http://localhost:4321` |
| `npm run build` | Build static Astro production bundle into `dist/` |
| `npm run preview` | Preview the static production bundle |
| `npm run typecheck` | Run `astro check` and `tsc --noEmit` across the codebase |
| `npm run lint` | Run ESLint (Astro, TypeScript, and React Hooks rules) |
| `npm test` | Build production bundle and run headless Chrome integration suite (`tests/runner.cjs`) |

---

## Testing & Verification Notes

- Override OS reduced motion during Playwright/Chrome testing with URL parameters: `?reduced=true` or `?motion=full`.
- `tests/runner.cjs` auto-detects Chrome across Windows/macOS/Linux or honors `CHROME_PATH` and `SKIP_BUILD=1`.
- Pre-cleanup V1 experimental components are preserved locally on branch `archive/v1-baseline`.

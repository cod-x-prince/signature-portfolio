<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENT OPERATING GUIDELINES — PARMBEER PORTFOLIO

## 1. Project Overview & Identity
- **Name**: Parmbeer Singh Portfolio (`parmbeer-portfolio`)
- **Type**: Luxury Editorial Studio × Black Gallery × Personal Digital Experience
- **Audience**: Personal-brand founders, CEOs, and high-caliber operators
- **Domain**: `parmbeeredits.com`
- **Core Positioning**: *"I don't edit videos. I help people communicate ideas that deserve to be understood."*

---

## 2. Source of Truth Hierarchy
Always prioritize sources in this strict order:
1. **CURRENT CODEBASE** (`app/`, `components/`, `content/`, `public/`) — Highest authority
2. **CONTENT DATA FILES** (`content/*.ts`) — Structured text & metadata
3. **ACTIVE DOCUMENTATION** (`files/00_*.md` to `files/14_*.md`) — Architectural specs & system guides
4. **ARCHIVED SPECIFICATIONS** (`files/archive/`) — Historical references only
5. **AGENT ASSUMPTIONS** — Lowest authority

*Note*: If archived specs mention Vite, GSAP, or oxblood accents, ignore them: the current codebase uses **Next.js 16.3.1 (App Router)**, **Framer Motion 11.11.17**, and a **two-tone Charcoal/Off-White palette**.

---

## 3. Visual & Spatial Architecture Rules

### Palette Tokens (Two-Tone System)
- `--charcoal`: `#151515` (Primary dark canvas & section surface)
- `--charcoal-soft`: `#202020` (Elevated card/dialog surface)
- `--off-white`: `#F1EEE7` (Text on dark & inverted CTA background)
- `--off-white-soft`: `#E7E3DB` (Secondary light tone)
- `--line-dark`: `rgba(241, 238, 231, 0.18)` (Hairline dividers on charcoal)
- `--line-light`: `rgba(21, 21, 21, 0.16)` (Hairline dividers on off-white)
- **Constraint**: Strict two-tone palette. **ZERO** tertiary accent colors, neon glows, or gradient meshes.

### Typography
- `font-display`: **Clash Display** (700, 600, 500) — Bold headlines, large kinetic statements.
- `font-serif`: **Playfair Display** (400, 600 Italic) — Humanity, philosophical passages.
- `font-sans`: **Satoshi** (400, 500, 700) — Body text, UI controls, navigation.
- `font-mono`: System monospace (`font-mono`) — Numerals, metadata, section tags.

### 3D Spatial World
- Global container: `components/spatial/SpatialWorld.tsx` (`perspective: 1400px`, `perspectiveOrigin: 50% 35%`, `transformStyle: preserve-3d`).
- Base layer: `components/spatial/Layer0.tsx` (`h-[106vh]`, `y: [0%, -4%]`).
- Section environments: `WorkEnvironment`, `ForEnvironment`, `MethodEnvironment`, `PositionEnvironment` (all `z-0`, `pointer-events-none`, dissolving via radial gradients).

### Continuous Horizontal Runway (Desktop)
- Orchestrated by `components/layout/HorizontalTrack.tsx`:
  - Dynamically measures runway width vs viewport width (`ResizeObserver`).
  - Sets outer section height to `H_viewport + D_travel`.
  - Fixes sticky viewport and transforms `scrollYProgress` [0, 1] into horizontal translation `x` [0, `-travelDistance`].
  - Seamlessly holds `WorkPreview`, `WhoIAmFor`, `FourRInteractiveObject`, and `PositioningStatement`.
  - Gracefully collapses to vertical stacking on mobile (`<1024px`) and for users with `prefers-reduced-motion`.

---

## 4. Key Components & Locked Status

| Component | Path | Status | Notes |
| :--- | :--- | :--- | :--- |
| `IntroExperience` | `components/experience/IntroExperience.tsx` | 🔒 LOCKED | 6-state intro machine with handwritten SVG mask reveal. Do not modify timing. |
| `PersonalBridge` | `components/sections/PersonalBridge.tsx` | 🔒 LOCKED | Living portrait introduction with `CenterOutText` reveal. |
| `PortraitCycle` | `components/sections/PortraitCycle.tsx` | 🔒 LOCKED | Custom 60fps `useAnimationFrame` direct-DOM physics. Do not convert to Framer Motion. |
| `FilmSelector` | `components/sections/FilmSelector.tsx` | 🔒 LOCKED | 9:16 responsive video player with shallow curved 3D rotary number rail. |
| `FourRInteractiveObject`| `components/sections/FourRInteractiveObject.tsx`| 🔒 LOCKED | 4-stage interactive method artifact (Reveal, Refine, Represent, Repeat). |
| `PositioningStatement` | `components/sections/PositioningStatement.tsx` | 🔒 LOCKED | Philosophical climax with `PositionEnvironment` spatial arrival. |
| `ContactResolution` | `components/sections/ContactResolution.tsx` | 🔒 LOCKED | Charcoal → Off-White color inversion on scroll with direct contact channels. |
| `EditorialLineNavigation` | `components/navigation/EditorialLineNavigation.tsx` | 🔒 LOCKED | Right-rail navigation with 60fps RAF proximity falloff and difference blending. |
| `ConnectWithMe` | `components/navigation/ConnectWithMe.tsx` | 🔒 LOCKED | Accessible portaled dialog (`z-[100]`) with inquiry form and Cal.com integration. |
| `CustomBlendCursor` | `components/ui/CustomBlendCursor.tsx` | 🔒 LOCKED | Desktop difference-blend cursor dot (`12px` → `18px` on hover). |
| `AsciiCursor` | `components/ui/AsciiCursor.tsx` | 🔒 LOCKED | Canvas-based ASCII particle trail (`·`, `:`, `+`, `×`, `◇`, `*`). |
| `WorkPreview` | `components/sections/WorkPreview.tsx` | 🔒 LOCKED | Selected Pieces Work section canvas. Design-locked. |
| `ReelAxisSystem` | `components/sections/reel-axis/ReelAxisSystem.tsx` | 🔒 LOCKED | Left 9:16 film stage + right infinite text loop. Aligned editorial divider. |
| `ReelAxisVideo` | `components/sections/reel-axis/ReelAxisVideo.tsx` | 🔒 LOCKED | Whole-canvas left-arrival media player. Strict hover-only lifecycle. Zero audio UI. |
| `WorkEditorialDivider` | `components/sections/WorkEditorialDivider.tsx` | 🔒 LOCKED | Minimal straight hairline rules + breathing text directly on canvas. |
| `HeroWorkTransition` | `components/sections/HeroWorkTransition.tsx` | 🔒 LOCKED | Photographic exposure drop + vermilion playhead film transport transition. |

---

## 5. Verification & Testing Protocol

Before proposing or finalizing any code modification:
1. Run typecheck: `npm run typecheck` (must produce zero errors).
2. Run build: `npm run build` (must pass Next.js App Router static compilation).
3. Ensure no secrets (API keys, tokens, credentials) are committed.
4. Ensure all links use relative paths or `siteConfig.siteUrl`.

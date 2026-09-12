# DESIGN.md — Production Design System & Visual Architecture

## 1. Vision & Emotional Tone
The design tone is a **Luxury Editorial Studio × Black Gallery × Personal Digital Experience**.
It is engineered for founders, CEOs, and high-caliber operators who explicitly distrust flashy editing gimmicks and loud hype. Every transition, typography choice, and spatial depth layer communicates **calm authority, structural intentionality, and creative trust**.

---

## 2. Palette (Strict Two-Tone System)

Defined in `app/globals.css` `:root` and mapped in `tailwind.config.ts`:

| Token | CSS Variable | Hex / RGB | Tailwind Utility | Role |
| :--- | :--- | :--- | :--- | :--- |
| **Charcoal** | `--charcoal` | `#151515` | `bg-charcoal`, `text-charcoal` | Primary dark environment, hero canvas, and body background |
| **Charcoal Soft** | `--charcoal-soft` | `#202020` | `bg-charcoal-soft` | Elevated dark surfaces (cards, video frames, dialogs) |
| **Off-White** | `--off-white` | `#F1EEE7` | `bg-off-white`, `text-off-white` | Primary light text on charcoal, and inverted CTA background |
| **Off-White Soft** | `--off-white-soft` | `#E7E3DB` | `bg-off-white-soft` | Secondary light surface & subtle contrast tone |
| **Line Dark** | `--line-dark` | `rgba(241, 238, 231, 0.18)` | `border-line-dark` | Hairline dividers and borders on dark background |
| **Line Light** | `--line-light` | `rgba(21, 21, 21, 0.16)` | `border-line-light` | Hairline dividers and borders on light background |

### Strict Color Rules:
- **Two-Tone Constraint**: Zero tertiary accent colors. Zero neon highlights.
- **No Decorative Gradients**: Gradients are reserved strictly for subtle spatial environmental falloffs and radial edge dissolutions.
- **Inverted Climax**: The only dramatic color transition occurs at the final section (`ContactResolution`), where background smoothly inverts from Charcoal to Off-White.

---

## 3. Typography Hierarchy

Loaded via Google Fonts and Fontshare CDN in `app/layout.tsx`:

| Typeface | Font Family | Weights | Role & Usage |
| :--- | :--- | :--- | :--- |
| **Clash Display** | `font-display` | 700, 600, 500 | **Authority & Headlines**: Large kinetic headlines, major section markers, display titles |
| **Playfair Display** | `font-serif` | 400, 600 (Italic) | **Humanity & Editorial Voice**: Philosophical quotes, emotional passages, intimate commentary |
| **Satoshi** | `font-sans` | 400, 500, 700 | **Clarity & Function**: Body text, interactive controls, form inputs, metadata labels |
| **System Monospace**| `font-mono` | 400, 600 | **Architectural Wayfinding**: Section index numerals (`01`, `02`), technical markers |

### Compositional Hierarchy:
Contrast is achieved through dramatic scale differences and generous negative space (e.g. massive Clash Display headlines paired with small, quiet Satoshi body copy), rather than decorative visual noise.

---

## 4. Spatial 3D Architecture & Environmental Planes

The entire homepage is wrapped in a 3D perspective world (`components/spatial/SpatialWorld.tsx`):
- **Perspective**: `1400px`
- **Perspective Origin**: `50% 35%`
- **Transform Style**: `preserve-3d`

### Environmental Layering (Z-Index Model):
```
┌────────────────────────────────────────────────────────┐  z-[9999]  CustomBlendCursor
│ ┌────────────────────────────────────────────────────┐ │  z-[100]   ConnectWithMe Dialog Portal
│ │ ┌────────────────────────────────────────────────┐ │ │  z-50      MenuOverlay (Mobile)
│ │ │ ┌────────────────────────────────────────────┐ │ │ │  z-40      EditorialLineNavigation / BrandSignature / AsciiCursor
│ │ │ │ ┌────────────────────────────────────────┐ │ │ │ │  z-10      Main Editorial Content (Hero / Runway / Resolution)
│ │ │ │ │ ┌────────────────────────────────────┐ │ │ │ │ │  z-0       Section Spatial Environments (Work / For / Method / Position)
│ │ │ │ │ │ ┌────────────────────────────────┐ │ │ │ │ │ │  z-0       Layer0 Base Canvas Background (y: 0% → -4%)
└─┴─┴─┴─┴─┴─┴────────────────────────────────┴─┴─┴─┴─┴─┴─┴┘
```

### Section Environments:
1. **WorkEnvironment** (`components/spatial/WorkEnvironment.tsx`): Physical Work Installation behind WHAT section (`y: [85, 0, -75]`, `opacity: [0, 0.95, 1.0, 0.95, 0]`).
2. **ForEnvironment** (`components/spatial/ForEnvironment.tsx`): Detached Atmospheric Corridor behind FOR section (`y: [55, 0, -45]`, `opacity: [0, 0.35, 0.45, 0.35, 0]`).
3. **MethodEnvironment** (`components/spatial/MethodEnvironment.tsx`): Workspace + Foreground Artifact behind METHOD section (`y: [65, 0, -60]`, `opacity: [0, 0.55, 0.70, 0.55, 0]`).
4. **PositionEnvironment** (`components/spatial/PositionEnvironment.tsx`): Deep Negative-Space Arrival Corridor behind POSITION section (`y: [30, 0, -25]`, `opacity: [0, 0.18, 0.28, 0.18, 0]`).

---

## 5. Continuous Horizontal Runway (Desktop)

Orchestrated by `components/layout/HorizontalTrack.tsx`:
- On viewports `>=1024px`, vertical scrolling is translated into continuous horizontal movement along a single unified runway.
- Dynamically measures total runway width using `ResizeObserver` and sets track height to `window.innerHeight + (runwayWidth - window.innerWidth)`.
- Uses Framer Motion's `useScroll` + `useTransform` to bind vertical progress `[0, 1]` to horizontal `x` translation `[0, -travelDistance]`.
- Encompasses 4 major narrative beats:
  1. `WorkPreview` (WHAT) — 9:16 `FilmSelector` with 3D rotary numbered navigation and archive status.
  2. `WhoIAmFor` (FOR) — 4 non-card recognition points with subtle hairline indicators.
  3. `FourRInteractiveObject` (METHOD) — 4-stage interactive method artifact (Reveal, Refine, Represent, Repeat).
  4. `PositioningStatement` (POSITION) — Philosophical quote climax decompression space.
- Automatically releases on mobile devices (`<1024px`) and for users with `prefers-reduced-motion: reduce` to standard vertical scrolling.

---

## 6. Cursor Systems & Micro-Interactions

### Dual-Layer Cursor Experience:
1. **CustomBlendCursor** (`components/ui/CustomBlendCursor.tsx`):
   - Desktop-only `mix-blend-mode: difference` cursor dot.
   - Smooth 60fps RAF position interpolation.
   - Dynamic size expansion: `12px` default → `18px` when hovering interactive elements (`a`, `button`, `input`, `[data-cursor]`).
   - Automatically disabled on touch/coarse devices (`@media (pointer: coarse)`).
2. **AsciiCursor** (`components/ui/AsciiCursor.tsx`):
   - Canvas-based trailing particle field using subtle ASCII typography symbols (`·`, `:`, `+`, `×`, `◇`, `*`).
   - Character persistence, velocity-directed spread damping, and smooth fade-out.

---

## 7. Motion Accessibility (`prefers-reduced-motion`)

When `prefers-reduced-motion: reduce` is detected:
- The handwritten SVG signature draws instantly at full opacity without animation delays.
- Spatial parallax and 3D depth translations are disabled.
- The desktop horizontal runway is replaced with clean, natural vertical scrolling.
- Page transitions render content instantly without position offsets.
- Custom cursor returns to standard system cursor behavior.

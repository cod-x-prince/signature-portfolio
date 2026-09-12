# SOURCE OF TRUTH HIERARCHY
1. CURRENT CODEBASE (highest authority)
2. CURRENT CONTENT/DATA FILES
3. CURRENT DOCUMENTATION
4. ARCHIVED SPECIFICATION
5. HISTORICAL CONVERSATION / ASSUMPTION (lowest authority)

# Design System

This document provides the authoritative specification of the visual design system, typography hierarchy, spatial layering, and UI tokens used across the portfolio.

---

## 1. Color System (Strict Two-Tone Palette)

Defined in `app/globals.css` `:root` and bound to Tailwind in `tailwind.config.ts`:

| Token | CSS Variable | Hex / RGBA Value | Tailwind Class | Architectural Role |
| :--- | :--- | :--- | :--- | :--- |
| **Charcoal** | `--charcoal` | `#151515` | `bg-charcoal`, `text-charcoal` | Primary dark canvas, hero background, and main environment |
| **Charcoal Soft** | `--charcoal-soft` | `#202020` | `bg-charcoal-soft` | Elevated dark surfaces (cards, video borders, interactive controls) |
| **Off-White** | `--off-white` | `#F1EEE7` | `bg-off-white`, `text-off-white` | Primary light text on charcoal, and inverted CTA surface |
| **Off-White Soft** | `--off-white-soft` | `#E7E3DB` | `bg-off-white-soft` | Secondary light surface & subtle contrast tone |
| **Line Dark** | `--line-dark` | `rgba(241, 238, 231, 0.18)` | `border-line-dark` | Hairline dividers and structural borders on dark background |
| **Line Light** | `--line-light` | `rgba(21, 21, 21, 0.16)` | `border-line-light` | Hairline dividers and structural borders on light background |

### Strict Color System Constraints:
- **Zero Accent Colors**: No secondary brand colors, no oxblood/red accents, no bright buttons.
- **Zero Neon / Glows**: No cyan/purple cyberpunk glows, no gradient meshes as decorative elements.
- **Controlled Inversion**: The only dramatic color transition occurs at `ContactResolution`, where the entire background inverts from Charcoal to Off-White as a philosophical destination.
- **Contrast Standard**: All text meets or exceeds WCAG AA contrast ratio requirements.

---

## 2. Typography System

The typography system is built around three distinct typefaces loaded in `app/layout.tsx`:

| Typeface | Delivery Pipeline | Available Weights | Tailwind Class | Semantic & Visual Role |
| :--- | :--- | :--- | :--- | :--- |
| **Clash Display** | Fontshare CDN | 500, 600, 700 | `font-display` | **Authority & Headlines**: Large kinetic headlines, major section titles, film titles |
| **Playfair Display** | Google Fonts (`next/font`) | 400, 600 (Normal + Italic) | `font-serif` | **Humanity & Editorial Voice**: Philosophical statements, quotes, emotional passages |
| **Satoshi** | Fontshare CDN | 400, 500, 700 | `font-sans` | **Clarity & Body**: Body copy, UI buttons, metadata labels, interactive controls |
| **System Monospace**| Local System Monospace | 400, 600 | `font-mono` | **Wayfinding & Status**: Section index numerals (`01`, `02`), technical markers |

### Typographic Hierarchy Rules:
1. **Scale Contrast Over Weight**: Contrast is established by pairing massive display headlines (e.g. 64px–120px) with small, quiet, restrained body copy (14px–16px), rather than heavy bold decoration.
2. **Editorial Serifs as Breath Points**: Playfair Display Italic is used sparingly to introduce warmth and human reflection into key philosophical statements.
3. **Monospace for Spatial Orientation**: Monospace is reserved exclusively for small architectural metadata (`STAGE 01`, `WHAT // SELECTED PIECES`, `ROUTE // /ABOUT`).

---

## 3. Spatial 3D Architecture & Environmental Planes

All homepage sections reside inside a 3D perspective container (`components/spatial/SpatialWorld.tsx`):
- `perspective: 1400px`
- `perspectiveOrigin: 50% 35%`
- `transformStyle: preserve-3d`

### Stacking Order & Depth Hierarchy:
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

### Environmental Planes:
- **Layer0** (`Layer0.tsx`): Fixed `h-[106vh]` base layer with subtle vertical parallax (`y: [0%, -4%]`).
- **WorkEnvironment** (`WorkEnvironment.tsx`): Physical work volume behind WHAT (`y: [85, 0, -75]`, `opacity: [0, 0.95, 1.0, 0.95, 0]`).
- **ForEnvironment** (`ForEnvironment.tsx`): Atmospheric corridor behind FOR (`y: [55, 0, -45]`, `opacity: [0, 0.35, 0.45, 0.35, 0]`).
- **MethodEnvironment** (`MethodEnvironment.tsx`): Structured workspace behind METHOD (`y: [65, 0, -60]`, `opacity: [0, 0.55, 0.70, 0.55, 0]`).
- **PositionEnvironment** (`PositionEnvironment.tsx`): Quiet arrival plane behind POSITION (`y: [30, 0, -25]`, `opacity: [0, 0.18, 0.28, 0.18, 0]`).

---

## 4. Cursor Systems

1. **CustomBlendCursor** (`components/ui/CustomBlendCursor.tsx`):
   - Desktop-only pointer follower using `mix-blend-mode: difference`.
   - Default size: `12px` circle; expands smoothly to `18px` when hovering interactive elements (`a`, `button`, `[data-cursor]`).
   - Automatically disabled on touch devices (`@media (pointer: coarse)`).
2. **AsciiCursor** (`components/ui/AsciiCursor.tsx`):
   - Canvas-based ASCII particle trail (`·`, `:`, `+`, `×`, `◇`, `*`).
   - Velocity-weighted directional spread with exponential fade persistence.

---

## 5. Accessibility & Base Resets

- **Focus States**: `:focus-visible` styled with `outline: 2px solid var(--off-white)` and `outline-offset: 4px`.
- **Text Selection**: Inverted colors via `selection:bg-off-white selection:text-charcoal`.
- **Scrollbar**: Custom charcoal track with subtle `rgba(241, 238, 231, 0.2)` thumb (width `6px`).
- **Reduced Motion**: Full support via `useReducedMotion` across all components (disables spatial parallax, horizontal runway pinning, and loader delays).

# SOURCE OF TRUTH HIERARCHY
1. CURRENT CODEBASE (highest authority)
2. CURRENT CONTENT/DATA FILES
3. CURRENT DOCUMENTATION
4. ARCHIVED SPECIFICATION
5. HISTORICAL CONVERSATION / ASSUMPTION (lowest authority)

# Spatial 3D System

This document specifies the complete **3D perspective spatial architecture** and environmental plane system powering the portfolio.

---

## 1. Spatial Architecture Overview

The spatial system elevates the website from a flat vertical page into a dimensional exhibition gallery. Content moves across multiple depth planes within a shared 3D perspective volume.

```
SpatialWorld (perspective: 1400px, preserve-3d)
├── Layer0 (z-0, fixed h-[106vh] base background with y: 0% → -4% parallax)
└── Main Content Canvas (z-10)
    ├── Stage 1: PersonalBridge (Vertical introduction)
    ├── Stage 2: HorizontalTrack Runway
    │   ├── WorkPreview + WorkEnvironment (z-0 behind WHAT)
    │   ├── WhoIAmFor + ForEnvironment (z-0 behind FOR)
    │   ├── FourRInteractiveObject + MethodEnvironment (z-0 behind METHOD)
    │   └── PositioningStatement + PositionEnvironment (z-0 behind POSITION)
    └── Stage 3: ContactResolution (Vertical color inversion resolution)
```

---

## 2. Global Spatial Components

### `SpatialWorld` (`components/spatial/SpatialWorld.tsx`)
- **CSS Properties:**
  - `perspective: 1400px`
  - `perspectiveOrigin: 50% 35%`
  - `transformStyle: preserve-3d`
- **Scroll Tracking:** Global `useScroll` targeting container reference with offset `['start start', 'end end']`.
- **Z-Index Layering:** `Layer0` sits at `z-0`, while children render at `z-10`.

### `Layer0` (`components/spatial/Layer0.tsx`)
- **Purpose:** Full-screen background plane creating a baseline sense of depth.
- **Dimensions:** `h-[106vh]` (provides 6vh vertical headroom to absorb parallax displacement without exposing blank gaps).
- **Background:** `bg-charcoal` (`#151515`).
- **Motion:** `scrollYProgress` mapped to `y: ['0%', '-4%']`. Disabled on touch devices and when `prefers-reduced-motion` is active.

---

## 3. Section Environmental Planes

Each environment plane is a `pointer-events-none`, `z-0` background layer positioned directly behind its respective section. Every environment possesses a unique visual archetype and motion personality:

### 1. WHAT — `WorkEnvironment` 🟢 COMPLETE / LOCKED
- **File:** `components/spatial/WorkEnvironment.tsx`
- **Spatial Archetype:** *Physical Work Installation*
- **Visual:** Strong, high-contrast dark atmospheric framing with pronounced depth boundaries.
- **Motion Deltas:**
  - `y`: `[0, 0.5, 1] → [85, 0, -75]`
  - `opacity`: `[0, 0.2, 0.5, 0.8, 1] → [0, 0.95, 1.0, 0.95, 0]`
  - `scale`: `[0, 0.5, 1] → [0.96, 1.0, 1.03]`
- **Design Role:** Delivers the strongest motion delta of all environments, establishing immediate physical presence for the featured films.

### 2. FOR — `ForEnvironment` 🟢 COMPLETE / LOCKED
- **File:** `components/spatial/ForEnvironment.tsx`
- **Spatial Archetype:** *Detached Atmospheric Corridor*
- **Visual:** Wide, diffuse radial light falloffs creating a subtle floating corridor effect.
- **Motion Deltas:**
  - `y`: `[0, 0.5, 1] → [55, 0, -45]`
  - `opacity`: `[0, 0.25, 0.5, 0.75, 1] → [0, 0.35, 0.45, 0.35, 0]`
  - `scale`: `[0, 0.5, 1] → [0.985, 1.0, 1.015]`
- **Design Role:** Intentionally gentler than WorkEnvironment to keep focus entirely on reading the 4 recognition points.

### 3. METHOD — `MethodEnvironment` 🟢 COMPLETE / LOCKED
- **File:** `components/spatial/MethodEnvironment.tsx`
- **Spatial Archetype:** *Workspace + Foreground Artifact*
- **Visual:** Structured studio volume dissolving via soft radial gradients.
- **Motion Deltas:**
  - `y`: `[0, 0.5, 1] → [65, 0, -60]`
  - `opacity`: `[0, 0.25, 0.5, 0.75, 1] → [0, 0.55, 0.70, 0.55, 0]`
  - `scale`: `[0, 0.5, 1] → [0.975, 1.0, 1.025]`
- **Design Role:** Frames the interactive 4R method artifact with physical workspace depth.

### 4. POSITION — `PositionEnvironment` 🟢 COMPLETE (Phase 3B.4)
- **File:** `components/spatial/PositionEnvironment.tsx`
- **Spatial Archetype:** *Deep Negative-Space Arrival Corridor*
- **Visual:** Expansive, ultra-quiet atmospheric arrival plane dissolving into Layer 0.
- **Motion Deltas:**
  - `y`: `[0, 0.5, 1] → [30, 0, -25]`
  - `opacity`: `[0, 0.2, 0.5, 0.8, 1] → [0, 0.18, 0.28, 0.18, 0]`
  - `scale`: `[0, 0.5, 1] → [0.99, 1.0, 1.01]`
- **Design Role:** Quietest environment acting as a decompression corridor and philosophical arrival point between the METHOD workspace and the final CONTACT world.

---

## 4. Stacking Order (Z-Index Hierarchy)

| Z-Index | Component | Type | Interaction |
| :--- | :--- | :--- | :--- |
| `z-[9999]` | `CustomBlendCursor` | Global Cursor | `pointer-events-none` |
| `z-[100]` | `ConnectWithMe` Dialog | Portal Overlay | `pointer-events-auto` |
| `z-50` | `MenuOverlay` | Mobile Menu | `pointer-events-auto` |
| `z-40` | `EditorialLineNavigation` | Desktop Right Rail | `pointer-events-auto` |
| `z-40` | `BrandSignature` | Persistent Logo | `pointer-events-auto` |
| `z-40` | `AsciiCursor` | Canvas Trail | `pointer-events-none` |
| `z-30` | `FloatingNavigation` | Mobile Nav Trigger | `pointer-events-auto` |
| `z-10` | Section Content (`HorizontalTrack`, etc.) | Page Elements | `pointer-events-auto` |
| `z-0` | Spatial Environments (`Work`, `For`, etc.) | Background Volumes | `pointer-events-none` |
| `z-0` | `Layer0` | Base World Canvas | `pointer-events-none` |

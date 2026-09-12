# SOURCE OF TRUTH HIERARCHY
1. CURRENT CODEBASE (highest authority)
2. CURRENT CONTENT/DATA FILES
3. CURRENT DOCUMENTATION
4. ARCHIVED SPECIFICATION
5. HISTORICAL CONVERSATION / ASSUMPTION (lowest authority)

# Interaction and Motion Architecture

This document specifies the exact numerical values, easing curves, scroll ranges, and physics parameters governing all motion and interactions in the portfolio.

---

## 1. Core Motion Libraries & Principles
- **Primary Library:** Framer Motion 11.11.17.
- **Physics Engine:** Custom 60fps `requestAnimationFrame` loops for performance-critical components (`PortraitCycle`, `EditorialLineNavigation`, `CustomBlendCursor`, `AsciiCursor`).
- **Standard Luxury Ease Curve:** `[0.76, 0, 0.24, 1]` (Cubic Bezier providing a rapid acceleration followed by a long, calm settling decrescendo).
- **Secondary Spring / Fluid Curve:** `[0.16, 1, 0.3, 1]`.

---

## 2. Master Loader Sequence (`IntroExperience`)

State machine: `signature` → `ready-to-enter` → `video-playing` → `video-ended` → `entering-site` → `complete`

| Element | Motion Property | Value Range | Duration / Timing | Easing Function |
| :--- | :--- | :--- | :--- | :--- |
| **Signature Path** | `pathLength` | `0 → 1` | `1.6s` | `[0.76, 0, 0.24, 1]` |
| **Signature Mask Rect** | `opacity` | `0 → 1` | `0.2s` (delay `1.4s`) | `easeOut` |
| **Tap Cue Text** | `opacity` | `[0.45, 0.70, 0.45]` | `1.4s` loop | `easeInOut` |
| **Signature Surface Exit**| `y` | `0 → -100%` | `1.1s` | `[0.76, 0, 0.24, 1]` |
| **Showreel Layer Exit** | `y`, `scale` | `y: 0 → -100vh`, `scale: 1 → 0.96` | `0.85s` | `[0.76, 0, 0.24, 1]` |
| **Scroll Arrow Prompt** | `y` | `[0, 5, 0]` | `1.6s` loop | `easeInOut` |

---

## 3. Continuous Horizontal Runway (`components/layout/HorizontalTrack.tsx`)

On desktop viewports (`>=1024px`), `HorizontalTrack` calculates:
$$\Delta_{\text{travel}} = W_{\text{runway}} - W_{\text{viewport}}$$
$$H_{\text{track}} = H_{\text{viewport}} + \Delta_{\text{travel}}$$

- **Scroll Binding:** Uses Framer Motion's `useScroll` with `offset: ['start start', 'end end']`.
- **Translation:** `x` transforms linearly from `0px` to `-\Delta_{\text{travel}}px` as `scrollYProgress` moves `0 → 1`.
- **Will-Change:** `will-change-transform` applied to the horizontal container for hardware-accelerated composite rendering.

---

## 4. Section Scroll & Parallax Values

Unless otherwise specified, sections use `useScroll` with offset `['start end', 'end start']`:

### PersonalBridge (`components/sections/PersonalBridge.tsx`)
- `portraitY`: `[0, 1] → [0, -50]`
- `portraitOpacity`: `[0, 0.7, 1] → [1, 0.95, 0.35]`
- `portraitScale`: `[0, 1] → [1, 0.97]`
- `headlineY`: `[0, 1] → [0, -85]`
- `headlineOpacity`: `[0, 0.6, 1] → [1, 0.9, 0.25]`
- Hand-drawn SVG Line: `pathLength: 0 → 1`, `opacity: 0 → 1` (`0.8s`, delay `0.1s`).

### WorkPreview (`components/sections/WorkPreview.tsx`)
- `headerY`: `[0, 0.5, 1] → [25, 0, -18]`
- `filmY`: `[0, 0.5, 1] → [30, 0, -22]`
- `archiveY`: `[0, 0.5, 1] → [45, 0, -30]`
- `archiveScale`: `[0, 0.5, 1] → [0.985, 1.0, 0.985]`
- `archiveOpacity`: `[0.1, 0.4, 0.8, 1] → [0.5, 1.0, 1.0, 0.4]`

### WhoIAmFor (`components/sections/WhoIAmFor.tsx`)
- `headerY`: `[0, 0.4, 0.8, 1] → [24, 0, 0, -20]`
- `headerOpacity`: `[0, 0.2, 0.8, 1] → [0.6, 1.0, 1.0, 0.6]`
- `contentY`: `[0, 0.5, 1] → [30, 0, -25]`

### FourRInteractiveObject (`components/sections/FourRInteractiveObject.tsx`)
- Scroll offset: `['start start', 'end end']`
- `artifactY`: `[0, 0.5, 1] → [20, 0, -15]`
- `containerOpacity`: `[0, 0.08, 0.92, 1] → [0.7, 1.0, 1.0, 0.6]`
- `containerScale`: `[0, 0.08, 0.92, 1] → [0.99, 1.0, 1.0, 0.99]`
- Active Stage Breakpoints: `scrollYProgress` triggers state changes at `<0.25` (01 Reveal), `0.25–0.50` (02 Refine), `0.50–0.75` (03 Represent), `>0.75` (04 Repeat).

### PositioningStatement (`components/sections/PositioningStatement.tsx`)
- `quoteY`: `[0, 0.5, 1] → [18, 0, -12]`
- `quoteScale`: `[0, 0.5, 1] → [0.985, 1.0, 1.008]`
- `quoteOpacity`: `[0, 0.25, 0.8, 1] → [0.75, 1.0, 1.0, 0.70]`
- `supportingY`: `[0, 0.5, 1] → [12, 0, -8]`
- `supportingOpacity`: `[0, 0.25, 0.8, 1] → [0.60, 0.85, 0.85, 0.60]`

### ContactResolution (`components/sections/ContactResolution.tsx`)
- Scroll offset: `['start end', 'start 35%']`
- `backgroundColor`: `[0, 1] → ['#151515', '#F1EEE7']`
- `textColor`: `[0, 1] → ['#F1EEE7', '#151515']`
- `contentY`: `[0, 1] → [30, 0]`
- `contentOpacity`: `[0, 0.7] → [0.6, 1.0]`

---

## 5. Spatial Environment Motion Deltas

| Environment Component | Spatial Archetype | Parallax `y` | Scale | Opacity Curve |
| :--- | :--- | :--- | :--- | :--- |
| **Layer0** | World Base Plane | `['0%', '-4%']` | `1.0` | `1.0` (Constant) |
| **WorkEnvironment** | Physical Work Installation | `[85, 0, -75]` | `[0.96, 1.0, 1.03]` | `[0, 0.95, 1.0, 0.95, 0]` |
| **ForEnvironment** | Detached Atmospheric Corridor | `[55, 0, -45]` | `[0.985, 1.0, 1.015]` | `[0, 0.35, 0.45, 0.35, 0]` |
| **MethodEnvironment** | Workspace + Foreground Artifact | `[65, 0, -60]` | `[0.975, 1.0, 1.025]` | `[0, 0.55, 0.70, 0.55, 0]` |
| **PositionEnvironment** | Deep Negative-Space Arrival | `[30, 0, -25]` | `[0.99, 1.0, 1.01]` | `[0, 0.18, 0.28, 0.18, 0]` |

---

## 6. Real-Time Proximity Physics (`EditorialLineNavigation`)

- **Proximity Search Radius:** `PROXIMITY_RADIUS = 140px`
- **Interpolation Factor:** `LERP_FACTOR = 0.18`
- **Quadratic Distance Falloff:** $\text{effect} = \left(1 - \frac{\text{dist}_Y}{140}\right)^2$
- **Target Dynamics:**
  - Shift: Base `0px` (or `12px` when active) + up to `14px` proximity $\to$ clamped at `26px`.
  - Opacity: Base `0.45` (or `1.0` when active) + up to `0.45` proximity $\to$ clamped at `1.0`.
  - Marker Width: Base `18px–34px` (or `36px–50px` when active) + up to `12px` proximity.

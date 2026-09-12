# SOURCE OF TRUTH HIERARCHY
1. CURRENT CODEBASE (highest authority)
2. CURRENT CONTENT/DATA FILES
3. CURRENT DOCUMENTATION
4. ARCHIVED SPECIFICATION
5. HISTORICAL CONVERSATION / ASSUMPTION (lowest authority)

# Component Architecture

Exhaustive catalog of ALL **34 components** in the codebase organized by domain directory.

---

## 1. `components/experience/` (2 files)

### `IntroExperience`
- **Path:** `components/experience/IntroExperience.tsx`
- **Role:** Master introductory sequence — geometry-derived handwriting SVG mask reveal → unmuted showreel layer → seamless site handoff.
- **Props:** `onComplete: () => void`, `onHandoffComplete?: () => void`
- **State Machine:** 6 states (`signature`, `ready-to-enter`, `video-playing`, `video-ended`, `entering-site`, `complete`).
- **Dependencies:** `framer-motion`, `@/content/work` (`featuredWork`).
- **Status:** 🔒 **LOCKED** (Handcrafted timing, Safari video autoplay handling, scroll/touch interception).
- **Do Not Change:** Modify the state machine, alter pathLength duration (1.6s), change handoff duration (0.85s), or alter SVG pen centerline mask.

### `SignatureLoader`
- **Path:** `components/experience/SignatureLoader.tsx`
- **Role:** Named alias and re-export for `IntroExperience`.
- **Status:** 🔒 **LOCKED**.

---

## 2. `components/layout/` (2 files)

### `HorizontalTrack` (Desktop Runway)
- **Path:** `components/layout/HorizontalTrack.tsx`
- **Role:** Converts vertical window scrolling into continuous horizontal translation across Stage 2 homepage sections (`WorkPreview`, `WhoIAmFor`, `FourRInteractiveObject`, `PositioningStatement`).
- **Props:** `children: React.ReactNode`
- **Mechanism:** Dynamically measures runway width using `ResizeObserver`. Pins sticky viewport on desktop (`>=1024px`) and maps `scrollYProgress` [0, 1] to `x` [0, `-travelDistance`].
- **Responsive Behavior:** Gracefully falls back to a vertical flex column on mobile viewports and when `prefers-reduced-motion` is active.
- **Status:** 🔒 **LOCKED**.

### `PageTransition`
- **Path:** `components/layout/PageTransition.tsx`
- **Role:** Handles route-aware subtle opacity and offset transitions between subpages.
- **Props:** `children: React.ReactNode`
- **Animation:** `opacity: [0, 1]`, `x: [±28, 0]`, `y: [±8, 0]` (0.35s).
- **Reduced Motion:** Bypasses animation and renders children directly.
- **Status:** 🟢 Complete.

---

## 3. `components/sections/` (11 files)

### `HomeClient`
- **Path:** `components/sections/HomeClient.tsx`
- **Role:** Master orchestrator for the homepage. Coordinates `SignatureLoader` overlay, `PersonalBridge` reveal, desktop `HorizontalTrack` runway, and `ContactResolution`.
- **Status:** 🟢 Complete (Orchestrator).

### `HeroShowreel`
- **Path:** `components/sections/HeroShowreel.tsx`
- **Role:** Standalone 16:9 showreel presentation player with scroll-linked parallax (`scale: [1, 0.96]`, `x: [0, -20]`).
- **Status:** 🔒 **LOCKED**.

### `PersonalBridge`
- **Path:** `components/sections/PersonalBridge.tsx`
- **Role:** Introduction section pairing the living portrait marquee with `CenterOutText` typographic headline.
- **Props:** `isRevealed?: boolean`
- **Elements:** Editorial `"SOME OF ME ↓"` vertical annotation rail, hand-drawn SVG line, `PortraitCycle`, and lower right `#work` directional cue.
- **Status:** 🔒 **LOCKED**.

### `PortraitCycle`
- **Path:** `components/sections/PortraitCycle.tsx`
- **Role:** Infinite physics-based vertical portrait scroll track displaying 10 portraits (`p1.png` to `p10.png`).
- **Mechanism:** Custom 60fps `useAnimationFrame` direct-DOM velocity physics. Pauses on hover, accelerates on click.
- **Status:** 🔒 **LOCKED** (Performance-critical; do NOT convert to Framer Motion).

### `WorkPreview`
- **Path:** `components/sections/WorkPreview.tsx`
- **Role:** Container for `FilmSelector` and authentic editorial archive status note.
- **Spatial Layer:** `WorkEnvironment` (`y: [85, 0, -75]`, `opacity: [0, 0.95, 1.0, 0.95, 0]`).
- **Status:** 🔒 **LOCKED**.

### `FilmSelector`
- **Path:** `components/sections/FilmSelector.tsx`
- **Role:** Responsive 9:16 vertical video player with shallow curved 3D rotary number selector (`01` through `05`), audio unmuting toggle, and expandable metadata drawer (`My Role` / `Creative Approach`).
- **Status:** 🔒 **LOCKED**.

### `WhoIAmFor`
- **Path:** `components/sections/WhoIAmFor.tsx`
- **Role:** 4 asymmetric non-card recognition points defining ideal founder fit.
- **Spatial Layer:** `ForEnvironment` (`y: [55, 0, -45]`, `opacity: [0, 0.35, 0.45, 0.35, 0]`).
- **Status:** 🟢 Complete.

### `FourRInteractiveObject`
- **Path:** `components/sections/FourRInteractiveObject.tsx`
- **Role:** 4-stage interactive method artifact representing the 4R framework (Reveal, Refine, Represent, Repeat).
- **Spatial Layer:** `MethodEnvironment` (`y: [65, 0, -60]`, `opacity: [0, 0.55, 0.70, 0.55, 0]`).
- **Status:** 🔒 **LOCKED**.

### `PositioningStatement`
- **Path:** `components/sections/PositioningStatement.tsx`
- **Role:** Philosophical climax quote decompression space.
- **Spatial Layer:** `PositionEnvironment` (`y: [30, 0, -25]`, `opacity: [0, 0.18, 0.28, 0.18, 0]`).
- **Status:** 🔒 **LOCKED**.

### `PortraitMoment`
- **Path:** `components/sections/PortraitMoment.tsx`
- **Role:** Counter-motion parallax portrait layout used on the `/about` route (`image: [-20, 20]`, `copy: [20, -20]`).
- **Status:** 🔒 **LOCKED**.

### `ContactResolution`
- **Path:** `components/sections/ContactResolution.tsx`
- **Role:** Final CTA section featuring smooth Charcoal → Off-White background & text color inversion on scroll.
- **Status:** 🔒 **LOCKED**.

---

## 4. `components/spatial/` (6 files)

### `SpatialWorld`
- **Path:** `components/spatial/SpatialWorld.tsx`
- **Role:** 3D perspective world container wrapping all homepage content.
- **CSS:** `perspective: 1400px`, `perspectiveOrigin: 50% 35%`, `transformStyle: preserve-3d`.
- **Status:** 🔒 **LOCKED**.

### `Layer0`
- **Path:** `components/spatial/Layer0.tsx`
- **Role:** Fixed `h-[106vh]` base background plane with subtle scroll parallax (`y: [0%, -4%]`).
- **Status:** 🔒 **LOCKED**.

### `WorkEnvironment`
- **Path:** `components/spatial/WorkEnvironment.tsx`
- **Role:** Spatial background for WHAT section (Physical Work Installation archetype).
- **Status:** 🔒 **LOCKED**.

### `ForEnvironment`
- **Path:** `components/spatial/ForEnvironment.tsx`
- **Role:** Spatial background for FOR section (Detached Atmospheric Corridor archetype).
- **Status:** 🔒 **LOCKED**.

### `MethodEnvironment`
- **Path:** `components/spatial/MethodEnvironment.tsx`
- **Role:** Spatial background for METHOD section (Workspace + Foreground Artifact archetype).
- **Status:** 🔒 **LOCKED**.

### `PositionEnvironment`
- **Path:** `components/spatial/PositionEnvironment.tsx`
- **Role:** Spatial background for POSITION section (Deep Negative-Space Arrival Corridor archetype).
- **Status:** 🔒 **LOCKED** (Phase 3B.4 completed and integrated).

---

## 5. `components/navigation/` (7 files)

### `EditorialLineNavigation`
- **Path:** `components/navigation/EditorialLineNavigation.tsx` + `.css`
- **Role:** Desktop right-rail navigation with 60fps RAF proximity falloff calculation, dynamic marker width expansion, and difference blending.
- **Status:** 🔒 **LOCKED**.

### `FloatingNavigation`
- **Path:** `components/navigation/FloatingNavigation.tsx`
- **Role:** Mobile top header housing the hamburger menu trigger.
- **Status:** 🟢 Complete.

### `MenuOverlay`
- **Path:** `components/navigation/MenuOverlay.tsx`
- **Role:** Full-screen mobile spatial menu with media preloading and 1.1s surface translation.
- **Status:** 🔒 **LOCKED**.

### `BrandSignature`
- **Path:** `components/navigation/BrandSignature.tsx`
- **Role:** Fixed top-center identity element (`PARMBEER SINGH`) with `mix-blend-mode: difference`.
- **Status:** 🔒 **LOCKED**.

### `ConnectWithMe`
- **Path:** `components/navigation/ConnectWithMe.tsx`
- **Role:** Portaled accessible dialog (`z-[100]`) offering 3 contact pathways (Cal.com booking, quick note form, WhatsApp).
- **Status:** 🔒 **LOCKED**.

### `useActiveSection`
- **Path:** `components/navigation/useActiveSection.ts`
- **Role:** Tracks active section using an `IntersectionObserver` calibrated to a 35% viewport reading line.
- **Status:** 🔒 **LOCKED**.

### `useConnectState`
- **Path:** `components/navigation/useConnectState.ts`
- **Role:** Global subscriber hook notifying other components when `ConnectWithMe` is opened or closed.
- **Status:** 🟢 Complete.

---

## 6. `components/horizontal/` (5 files)

Used on the isolated `/horizontal` route:
1. `HorizontalExperience.tsx`: Orchestrates the standalone 6-beat horizontal exhibition.
2. `HorizontalTrack.tsx`: Specialized panel container for isolated horizontal scrolling.
3. `PixelGrid.tsx`: Canvas pixel backdrop.
4. `ScrollPanel.tsx`: Individual narrative slide panel.
5. `useHorizontalScroll.ts`: Wheel/touch/keyboard navigation hook with panel snap.

---

## 7. `components/typography/` (1 file)

### `CenterOutText`
- **Path:** `components/typography/CenterOutText.tsx`
- **Role:** Characters split and animate outwards from the center of each line with wave easing (`[0.76, 0, 0.24, 1]`).
- **Status:** 🔒 **LOCKED**.

---

## 8. `components/ui/` (3 files)

### `CustomBlendCursor`
- **Path:** `components/ui/CustomBlendCursor.tsx`
- **Role:** Desktop `mix-blend-mode: difference` cursor follower (`12px` default, `18px` hover).
- **Status:** 🔒 **LOCKED**.

### `AsciiCursor`
- **Path:** `components/ui/AsciiCursor.tsx` + `.css`
- **Role:** Canvas-based ASCII particle trail following cursor movement.
- **Status:** 🔒 **LOCKED**.

### `OptionWheel`
- **Path:** `components/ui/OptionWheel.tsx` + `.css`
- **Role:** 3D rotary option wheel with cosine depth math.
- **Status:** 🟢 Complete.

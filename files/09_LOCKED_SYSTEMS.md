# LOCKED SYSTEMS — NON-NEGOTIABLE ARCHITECTURAL GUARDRAILS

## What "Locked" Means
A **locked system** is a component, animation curve, layout mechanism, or visual style that has been deliberately designed, tested, mathematically calibrated, and approved. 

Modifying any locked system without understanding its historical decisions risks degrading performance, breaking responsiveness, or destroying weeks of design craft.

---

## 🔒 Complete Catalog of Locked Systems

### 1. `IntroExperience` & `SignatureLoader`
- **Files:** `components/experience/IntroExperience.tsx`, `components/experience/SignatureLoader.tsx`
- **Why Locked:** A delicate 6-state machine coordinating handwriting SVG pen-centerline mask drawing (`1.6s`), unmuted video playback on direct user gesture, Safari autoplay policies, non-passive wheel/touch interception, and upward translation handoff (`0.85s`).
- **DO NOT:** Alter state transitions, change timing constants, modify the SVG pen path coordinates, or remove touch swipe interception.

### 2. `HorizontalTrack` (Desktop Runway)
- **File:** `components/layout/HorizontalTrack.tsx`
- **Why Locked:** Dynamically binds window scroll to a continuous horizontal flight path across Stage 2 sections (`WorkPreview`, `WhoIAmFor`, `FourRInteractiveObject`, `PositioningStatement`) using `ResizeObserver` and Framer Motion's `useScroll` + `useTransform`.
- **DO NOT:** Alter the dynamic height formula ($H_{\text{viewport}} + \Delta_{\text{travel}}$), break the desktop `sticky top-0` positioning, or remove the mobile flex column fallback.

### 3. `PortraitCycle`
- **File:** `components/sections/PortraitCycle.tsx`
- **Why Locked:** Custom 60fps physics loop built on `useAnimationFrame` and direct DOM `style.transform` mutation. Engineered specifically to avoid React render overhead while providing infinite scrolling and hover/click velocity dampening.
- **DO NOT:** Convert to Framer Motion, change physics decay constants, or replace with CSS keyframes.

### 4. `FilmSelector`
- **File:** `components/sections/FilmSelector.tsx`
- **Why Locked:** Responsive 9:16 aspect ratio video stage paired with a mathematically curved 3D rotary number selector with transit easing (`[0.22, 1, 0.36, 1]`) and expandable metadata drawers.
- **DO NOT:** Change the 9:16 aspect ratio, alter the curved nav slot math ($R = 320\text{px}$), or replace the rotary rail with flat pagination dots.

### 5. `ContactResolution`
- **File:** `components/sections/ContactResolution.tsx`
- **Why Locked:** The smooth charcoal-to-off-white color inversion on scroll (`offset: ['start end', 'start 35%']`) serves as the emotional and philosophical climax of the entire portfolio.
- **DO NOT:** Remove the color inversion, alter the scroll trigger breakpoints, or introduce accent button fills.

### 6. `EditorialLineNavigation`
- **Files:** `components/navigation/EditorialLineNavigation.tsx`, `EditorialLineNavigation.css`
- **Why Locked:** 60fps RAF proximity tracking loop with mathematical quadratic falloff (`PROXIMITY_RADIUS = 140px`, `LERP_FACTOR = 0.18`), dynamic marker width expansion, and `mix-blend-mode: difference`.
- **DO NOT:** Convert to static CSS hover states, change proximity radius, or remove difference blending.

### 7. `ConnectWithMe`
- **File:** `components/navigation/ConnectWithMe.tsx`
- **Why Locked:** Portaled accessible dialog (`z-[100]`) with complete focus trapping, Escape key dismissal, outside click detection, and direct mailto form compilation.
- **DO NOT:** Remove focus trapping, break keyboard accessibility, or change portal layering.

### 8. `SpatialWorld`, `Layer0`, & All Section Environments
- **Files:** `SpatialWorld.tsx`, `Layer0.tsx`, `WorkEnvironment.tsx`, `ForEnvironment.tsx`, `MethodEnvironment.tsx`, `PositionEnvironment.tsx`
- **Why Locked:** Master 3D perspective system (`1400px`, `preserve-3d`) paired with calibrated, distinct section-specific depth layers that dissolve via soft radial gradients.
- **DO NOT:** Flatten environments to uniform treatments, alter perspective values, or add opaque borders.

### 9. `CustomBlendCursor` & `AsciiCursor`
- **Files:** `CustomBlendCursor.tsx`, `AsciiCursor.tsx` (+ `.css`)
- **Why Locked:** Dual-layer desktop cursor experience pairing a `mix-blend-mode: difference` follower with a canvas-rendered ASCII character trail.
- **DO NOT:** Enable custom cursors on touch devices (`@media (pointer: coarse)`), alter blend modes, or modify ASCII particle lifetime parameters.

### 10. `CenterOutText`
- **File:** `components/typography/CenterOutText.tsx`
- **Why Locked:** Typographic character animation splitting from string center outward with calibrated wave easing `[0.76, 0, 0.24, 1]`.
- **DO NOT:** Remove word-wrapping whitespace preservation or alter character delay calculations.

### 11. Two-Tone Color System & Typography
- **Files:** `app/globals.css`, `tailwind.config.ts`
- **Why Locked:** Strict Charcoal (`#151515`) and Off-White (`#F1EEE7`) palette paired with Clash Display, Playfair Display, and Satoshi.
- **DO NOT:** Add accent colors, introduce neon glows, or replace font families.

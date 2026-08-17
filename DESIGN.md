# DESIGN.md — Parmbeer Edits (Immersive Direction)

## 1. Vision & Tone
The tone is elegant, minimal, and cinematic — inspired by high-craft designer portfolios (2-color palette, large kinetic type, GSAP scroll choreography) — but restrained enough for a founder audience that explicitly distrusts flashy editing and hype. Every animation feels inevitable and calm, not performative.

---

## 2. Palette (Strict System)
- **`--ink`**: `#111214` — Near-black, primary background for dark scenes.
- **`--paper`**: `#F6F5F1` — Near-white, primary background for light scenes & text on dark.
- **`--signal`**: `#B7472A` — Muted oxblood accent (the "recording tally light" color). Used **only** for:
  - Custom cursor dot
  - One subtle underline per section
  - CTA button fill
- **`--signal-text`**: `#96351F` — Computed 10%-darker WCAG AA compliant variant reserved strictly for small text on `--paper` (e.g. cursor label, inline link hover states).

*Strict Rule: Zero tertiary colors, zero gradient meshes, zero particle noise.*

---

## 3. Typography
- **Kinetic Display Face**: `Clash Display (Bold)` set at 120px+ on desktop hero. Animated on load and scroll (letters splitting/settling).
- **Body Face**: `Satoshi` (Regular/Medium) at a small, quiet scale. High contrast between massive display headline and quiet body copy.
- **Monospace Utility Face**: `IBM Plex Mono` for section numbers/markers and cursor-follow labels, used sparingly.

---

## 4. Structure & Motion Choreography
- **Full-Viewport Scenes**: Pinned GSAP `ScrollTrigger` sections.
- **Hero Scene**: Positioning statement *"I don't edit videos. I help people communicate ideas that deserve to be understood."* assembles from scattered kinetic fragments on load, holding calm once complete.
- **Custom Cursor (`CustomCursor.tsx`)**:
  - Small oxblood (`--signal`) dot with trailing monospace label (`scroll`, `view case study`).
  - **Touch Guard**: Automatically disabled on touch-primary devices (`@media (pointer: coarse)` / `('ontouchstart' in window)`).
- **4R Method Scene**: 4 pinned full-viewport stages where headlines scale down and slide to margins as the next stage's headline scales up to replace it.
  - **Mobile Pin Release**: Disables heavy 100vh pinned scroll on viewports < 768px to avoid mobile Safari momentum scroll jank.
- **Case Studies (`Work.tsx`)**:
  - **Authenticity Guardrail**: Zero fabricated client stories, zero fake metrics. Real Cloudflare Stream embeds are rendered if available; otherwise, an honest editorial "Case study in progress — details coming" state is shown.
- **Closing Scene (`FinalCTA.tsx`)**: Positioning statement re-assembles with final CTA button in `--signal`.

---

## 5. Motion Accessibility (`prefers-reduced-motion`)
- When `prefers-reduced-motion: reduce` is active:
  - Hero kinetic typography renders instantly in its final, calm position without fragment assembly.
  - 4R Method pins are disabled in favor of clean, standard vertical scrolling.
  - Custom cursor falls back to system cursor.

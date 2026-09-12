# DO NOT BREAK — CRITICAL ARCHITECTURAL GUARDRAILS

This document defines non-negotiable constraints, design rules, and technical guardrails. Read this before modifying any code.

---

## 1. Visual Identity & Design System
- ❌ **Do NOT add accent colors** to the strict two-tone Charcoal (`#151515`) and Off-White (`#F1EEE7`) palette.
- ❌ **Do NOT introduce neon glows, particle fields, gradient meshes, or glassmorphism**.
- ❌ **Do NOT use video-editing software metaphors** (e.g. NLE timelines, playheads, timecode displays, film-strip perforations).
- ❌ **Do NOT replace the full name "PARMBEER SINGH"** with initials, monograms, or generic icons.
- ❌ **Do NOT add decorative border lines or grid dividers** between sections.

---

## 2. Spatial Architecture & Layout
- ❌ **Do NOT alter `SpatialWorld` perspective** (`1400px`) or origin (`50% 35%`).
- ❌ **Do NOT flatten section environments** to a uniform background treatment (each environment has a distinct archetype and motion delta).
- ❌ **Do NOT break `HorizontalTrack` desktop mechanics** (the dynamic height formula $H_{\text{viewport}} + \Delta_{\text{travel}}$ ensures exact 1:1 scroll synchronization).
- ❌ **Do NOT remove the mobile flex column fallback** for viewports `<1024px` or when `prefers-reduced-motion` is active.

---

## 3. Motion & Performance Engineering
- ❌ **Do NOT convert `PortraitCycle` to Framer Motion** (its direct-DOM `useAnimationFrame` physics loop guarantees flawless 60fps performance without React re-render overhead).
- ❌ **Do NOT alter `IntroExperience` timing** (`1.6s` signature handwriting mask, `0.85s` handoff translation).
- ❌ **Do NOT add entrance animations to every element** (calm restraint is the defining characteristic of luxury editorial).
- ❌ **Do NOT enable custom cursors on touch devices** (CustomBlendCursor and AsciiCursor must remain disabled on coarse pointer devices).

---

## 4. Navigation & Interaction
- ❌ **Do NOT alter `EditorialLineNavigation` proximity constants** (`PROXIMITY_RADIUS = 140px`, `LERP_FACTOR = 0.18`).
- ❌ **Do NOT remove `mix-blend-mode: difference`** from navigation and logo elements.
- ❌ **Do NOT break keyboard accessibility** (modal focus trapping and `Escape` key listeners in `ConnectWithMe` and `MenuOverlay` must remain intact).

---

## 5. Content & Positioning Tone
- ❌ **Do NOT invent fake client statistics, revenue claims, or fabricated testimonials**.
- ❌ **Do NOT use hype/viral marketing language** (*"10x your views"*, *"growth hacks"*, *"viral secrets"*).
- ❌ **Do NOT introduce AI chatbots, popups, or aggressive lead magnets**.

---

## 6. Security & Environment
- ❌ **Do NOT expose private API keys, secrets, or personal phone numbers** in source code or documentation.
- ❌ **Do NOT commit `.env` or `.env.local` files**.

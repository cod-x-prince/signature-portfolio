# AI HANDOFF — START HERE

> **CRITICAL BRIEFING FOR AI AGENTS & DEVELOPERS**  
> You are entering an active, production-grade portfolio codebase. Do not treat this as a blank canvas or assume standard template patterns.  
> **READ THIS DOCUMENTATION AND INSPECT THE SOURCE FILES BEFORE PROPOSING CHANGES.**

---

## 1. Reading Order for AI Agents

Follow this exact sequence to build complete situational awareness:

1. **`14_AI_HANDOFF.md`** — You are here. High-level briefing and operating constraints.
2. **`00_PROJECT_CONTEXT.md`** — Technology stack, file tree, and routes directory.
3. **`09_LOCKED_SYSTEMS.md`** — Non-negotiable architectural guardrails.
4. **`10_CURRENT_IMPLEMENTATION_STATUS.md`** — Live status dashboard across all 34 components.
5. **`13_DO_NOT_BREAK.md`** — Critical guardrails and anti-patterns.
6. **Domain-Specific Documentation**:
   - `03_NARRATIVE_ARCHITECTURE.md` — 3-stage scroll model & narrative sequence.
   - `04_DESIGN_SYSTEM.md` — Palette tokens, typography scales, and visual rules.
   - `05_COMPONENT_ARCHITECTURE.md` — Detailed component catalog.
   - `06_INTERACTION_AND_MOTION.md` — Exact motion curves, easing, and physics math.
   - `07_SPATIAL_SYSTEM.md` — 3D perspective world and section environments.
   - `08_NAVIGATION_AND_CONTACT.md` — Navigation rails, mobile drawer, and contact modal.
7. **Supplemental Context**:
   - `01_PRODUCT_VISION.md` — Brand purpose and perception objectives.
   - `02_ICP_AND_POSITIONING.md` — Target founder audience profile.
   - `11_DEVELOPMENT_HISTORY.md` — Evolution of architectural decisions.
   - `12_ROADMAP.md` — Pre-launch asset checklist.

---

## 2. Source of Truth Hierarchy

```
CURRENT CODEBASE (app/, components/, content/)   ← Highest Authority
      ↓
CURRENT CONTENT DATA FILES (content/*.ts)
      ↓
CURRENT DOCUMENTATION (files/00-14, README.md, DESIGN.md, TECHSTACK.md)
      ↓
ARCHIVED SPECIFICATIONS (files/archive/)
      ↓
AGENT ASSUMPTIONS                                 ← Lowest Authority
```

*Rule:* If archived specifications in `files/archive/` contradict the active codebase, **THE CODEBASE IS CORRECT**.

---

## 3. What This Website Is

A luxury editorial portfolio and digital exhibition for **Parmbeer Singh** (`parmbeeredits.com`), creative director and founder content systems architect.

- **Aesthetic Tone:** Luxury Editorial Studio × Black Gallery × Personal Digital Experience.
- **Audience:** Personal-brand founders, CEOs, and high-caliber operators who value long-term brand authority over cheap viral hacks.
- **Core Positioning:** *"I don't edit videos. I help people communicate ideas that deserve to be understood."*
- **Relationship Promise:** *"I want to become the person clients think with, not just the person they work with."*

---

## 4. Master Narrative Architecture (3-Stage Scroll Model)

The homepage follows a **3-stage psychological journey**:

```
STAGE 1: VERTICAL HERO & INTRO
  • 00 INTRO       ── IntroExperience (Handwritten signature SVG mask reveal → Showreel layer → Site entry handoff)
  • 01 WHO         ── PersonalBridge (Living portrait marquee with 60fps physics + CenterOutText editorial reveal)

STAGE 2: CONTINUOUS HORIZONTAL RUNWAY (HorizontalTrack on Desktop)
  • 02 WHAT        ── WorkPreview (9:16 FilmSelector with curved 3D rotary number rail + WorkEnvironment)
  • 03 FOR         ── WhoIAmFor (4 asymmetric recognition points + ForEnvironment corridor)
  • 04 METHOD      ── FourRInteractiveObject (4R interactive method artifact + MethodEnvironment)
  • 05 POSITION    ── PositioningStatement (Philosophical quote climax + PositionEnvironment arrival plane)

STAGE 3: VERTICAL RESOLUTION
  • 06 CONTACT     ── ContactResolution (Smooth Charcoal → Off-White color inversion, Cal.com booking & inquiry channels)
```

---

## 5. Visual & Spatial Language

- **Palette Tokens:** Strict two-tone system:
  - `--charcoal` (`#151515`) — Main canvas & section background.
  - `--charcoal-soft` (`#202020`) — Elevated card/dialog surface.
  - `--off-white` (`#F1EEE7`) — Text on dark & inverted CTA background.
  - `--line-dark` (`rgba(241, 238, 231, 0.18)`) — Hairline borders on dark.
  - *Strict Rule: Zero tertiary accent colors, zero neon highlights.*
- **Typography:**
  - `font-display`: **Clash Display** (700, 600, 500) — Bold headlines.
  - `font-serif`: **Playfair Display** (400, 600 Italic) — Humanity & philosophy.
  - `font-sans`: **Satoshi** (400, 500, 700) — Body text & UI controls.
  - `font-mono`: **System Monospace** — Numerals & technical tags.
- **3D Spatial World:** Wrapped in `SpatialWorld.tsx` (`perspective: 1400px`, `preserve-3d`) with `Layer0` base parallax (`y: 0% → -4%`) and 4 distinct section environments (`WorkEnvironment`, `ForEnvironment`, `MethodEnvironment`, `PositionEnvironment`).
- **Dual Cursor Engine:** `CustomBlendCursor` (`mix-blend-mode: difference`, desktop only) + `AsciiCursor` (canvas trail).

---

## 6. What Is Locked (Do Not Modify Without Permission)

Over 25 core components and systems are **LOCKED** (see `09_LOCKED_SYSTEMS.md` for full rationales):
- `IntroExperience.tsx` (6-state machine, SVG mask timing)
- `HorizontalTrack.tsx` (Desktop dynamic scroll-to-horizontal translation)
- `PortraitCycle.tsx` (Custom 60fps direct-DOM velocity physics)
- `FilmSelector.tsx` (9:16 responsive video player + curved 3D rotary rail)
- `FourRInteractiveObject.tsx` (4R method artifact)
- `PositioningStatement.tsx` & `PositionEnvironment.tsx`
- `ContactResolution.tsx` (Charcoal → Off-White scroll color inversion)
- `EditorialLineNavigation.tsx` (60fps proximity falloff loop)
- `ConnectWithMe.tsx` (Portaled modal dialog `z-[100]`)
- `CustomBlendCursor.tsx` & `AsciiCursor.tsx`
- Strict Charcoal/Off-White two-tone palette and typography tokens.

---

## 7. Verification & Build Commands

Always run these commands before and after any code modification:

```bash
# TypeScript typecheck
npm run typecheck

# Production build
npm run build
```

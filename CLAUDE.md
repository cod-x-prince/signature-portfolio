# CLAUDE.md — Parmbeer Singh Portfolio

This repository contains the luxury editorial portfolio for **Parmbeer Singh** (`parmbeeredits.com`), built with **Next.js 16 (App Router)**, **React 18**, **TypeScript**, **Framer Motion 11**, and **Tailwind CSS 3.4**.

---

## ⚡ Quick Reference Commands

```bash
# Start local development server (http://localhost:3000)
npm run dev

# Run TypeScript typecheck (Zero emit)
npm run typecheck

# Production build
npm run build

# Start production server
npm run start

# Visual QA (Puppeteer script)
node scripts/final-immersive-qa.mjs
```

---

## 🏛️ Architecture & Key Systems

- **Homepage Flow**:
  1. `IntroExperience`: 6-state signature loader → showreel layer → smooth handoff into site.
  2. `PersonalBridge`: PortraitCycle (60fps direct-DOM RAF physics) + CenterOutText editorial headline.
  3. `HorizontalTrack` (Desktop Runway): Translates vertical scroll into horizontal translation across `WorkPreview`, `WhoIAmFor`, `FourRInteractiveObject`, and `PositioningStatement`.
  4. `ContactResolution`: Charcoal-to-off-white smooth background & text color inversion with Cal.com booking & inquiry form.
- **Global Spatial Perspective**: `SpatialWorld` (`perspective: 1400px`, `preserve-3d`) with `Layer0` base parallax.
- **Navigation**: `EditorialLineNavigation` (desktop right rail with RAF proximity physics) & `FloatingNavigation` (mobile drawer).
- **Cursor Systems**: `CustomBlendCursor` (`mix-blend-mode: difference`) + `AsciiCursor` (canvas trail).

---

## 🎨 Design Tokens & Constraints

- **Palette**: Two-tone `--charcoal` (`#151515`) & `--off-white` (`#F1EEE7`). Elevated cards: `--charcoal-soft` (`#202020`). Zero accent colors.
- **Typography**: `font-display` (Clash Display), `font-serif` (Playfair Display), `font-sans` (Satoshi), `font-mono` (System monospace).
- **Rules**:
  - NEVER introduce third-party UI component libraries (shadcn, MUI, Chakra) or heavy 3D packages (Three.js/GSAP).
  - Respect locked systems in `files/09_LOCKED_SYSTEMS.md`.
  - Always check `files/14_AI_HANDOFF.md` before making architectural suggestions.

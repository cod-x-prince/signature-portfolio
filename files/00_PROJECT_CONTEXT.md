# Project Context

## Project Identity
- **Project Name:** parmbeer-portfolio (package.json)
- **Purpose:** Personal portfolio for Parmbeer Singh — luxury editorial studio × black gallery × personal digital experience
- **Website Type:** Multi-page immersive portfolio with 3D spatial architecture & continuous horizontal runway
- **Domain:** parmbeeredits.com
- **Current Development Phase:** Phase 3B.4 (PositionEnvironment integrated & continuous horizontal runway active)

## Technology Stack
- **Framework:** Next.js 16.3.1 (App Router)
- **Language:** TypeScript 5.6.3 (strict mode, ES2020 target)
- **UI Library:** React 18.3.1
- **Animation & Physics:** Framer Motion 11.11.17 + custom 60fps RAF loops
- **Styling:** Tailwind CSS 3.4.15 + CSS custom properties
- **Icons:** Lucide React 0.460.0
- **Testing:** Puppeteer-core 25.8.0 (visual QA scripts)
- **Package Type:** ESM ("type": "module")
- **Image Formats:** AVIF, WebP, PNG
- **Fonts:** Clash Display (Fontshare CDN), Satoshi (Fontshare CDN), Playfair Display (Google Fonts)

---

## Project Structure
```
parmbeer-portfolio/
├── app/                          # Next.js App Router pages & metadata
│   ├── layout.tsx                # Root layout (fonts, cursors, nav, SEO, JSON-LD)
│   ├── page.tsx                  # Homepage entrypoint → HomeClient
│   ├── globals.css               # Design tokens, base styles, cursor reset
│   ├── not-found.tsx             # Custom 404
│   ├── robots.ts                 # Dynamic robots.txt generator
│   ├── sitemap.ts                # Dynamic sitemap.xml generator
│   ├── about/page.tsx            # /about route (Worldview & PortraitMoment)
│   ├── contact/page.tsx          # /contact route (ContactResolution)
│   ├── method/page.tsx           # /method route (The 4R Method)
│   ├── work/page.tsx             # /work route (Film archive & Case Studies)
│   └── horizontal/page.tsx       # /horizontal route (Isolated horizontal narrative)
├── components/
│   ├── experience/               # IntroExperience (6-state machine), SignatureLoader
│   ├── sections/                 # All homepage sections (11 components)
│   │   ├── HomeClient.tsx        # Homepage master layout orchestrator
│   │   ├── HeroShowreel.tsx      # 16:9 showreel with parallax
│   │   ├── PersonalBridge.tsx    # Portrait introduction & CenterOutText
│   │   ├── PortraitCycle.tsx     # 60fps direct-DOM velocity physics track
│   │   ├── WorkPreview.tsx       # WHAT section container + Archive status
│   │   ├── FilmSelector.tsx      # 9:16 video player with 3D rotary selector
│   │   ├── WhoIAmFor.tsx         # FOR section (4 recognition points)
│   │   ├── FourRInteractiveObject.tsx # METHOD section (4R interactive artifact)
│   │   ├── PositioningStatement.tsx  # POSITION section (Climax quote)
│   │   ├── PortraitMoment.tsx    # About page counter-motion layout
│   │   └── ContactResolution.tsx # Final color inversion CTA section
│   ├── spatial/                  # 3D perspective world & section environments (6 files)
│   │   ├── SpatialWorld.tsx      # 1400px perspective container
│   │   ├── Layer0.tsx            # Full-screen base parallax layer
│   │   ├── WorkEnvironment.tsx   # WHAT spatial environment
│   │   ├── ForEnvironment.tsx    # FOR spatial environment
│   │   ├── MethodEnvironment.tsx # METHOD spatial environment
│   │   └── PositionEnvironment.tsx # POSITION spatial environment
│   ├── navigation/               # Navigation & dialog components (7 files)
│   │   ├── EditorialLineNavigation.tsx + .css # Desktop right rail
│   │   ├── FloatingNavigation.tsx# Mobile top drawer trigger
│   │   ├── MenuOverlay.tsx       # Full-screen mobile spatial menu
│   │   ├── BrandSignature.tsx    # Persistent difference-blended logo
│   │   ├── ConnectWithMe.tsx     # Quick-connect modal dialog (z-[100])
│   │   ├── useActiveSection.ts   # Viewport reading line hook (35% threshold)
│   │   └── useConnectState.ts    # Global connect dialog state
│   ├── layout/                   # Layout helpers (2 files)
│   │   ├── HorizontalTrack.tsx   # Continuous horizontal scroll runway
│   │   └── PageTransition.tsx    # Direction-aware page transitions
│   ├── horizontal/               # Isolated horizontal experience (5 files)
│   │   ├── HorizontalExperience.tsx
│   │   ├── HorizontalTrack.tsx
│   │   ├── PixelGrid.tsx
│   │   ├── ScrollPanel.tsx
│   │   ├── horizontal-scroll.css
│   │   └── useHorizontalScroll.ts
│   ├── typography/               # CenterOutText (wave character reveal)
│   └── ui/                       # Cursors & interactive widgets (3 files)
│       ├── CustomBlendCursor.tsx # Difference-blend cursor dot
│       ├── AsciiCursor.tsx + .css# Canvas ASCII character trail
│       └── OptionWheel.tsx + .css# 3D rotary option wheel
├── content/                      # Typed TypeScript data sources
│   ├── fourR.ts                  # 4R Method stage data
│   ├── horizontalNarrative.ts    # 6-beat horizontal narrative copy
│   ├── navigation.ts             # Navigation items & route anchors
│   ├── philosophy.ts             # Editorial philosophy statements
│   ├── site.ts                   # Site metadata, credentials, URLs
│   └── work.ts                   # Portfolio video metadata & archive state
├── public/                       # Static assets
│   ├── assets/                   # Portrait series (p1.png - p10.png)
│   ├── showreel.mp4              # Featured showreel video
│   ├── showreel-poster.jpg       # Showreel video poster
│   ├── v.mp4 - v5.mp4            # Vertical portfolio work videos (9:16)
│   ├── favicon.svg               # Site favicon
│   └── signature.svg             # Brand signature SVG
├── scripts/                      # Automated visual testing scripts
└── files/                        # AUTHORITATIVE SYSTEM DOCUMENTATION
```

---

## Routes Catalog

| Route | Page Component | Key Sections / Architecture | SEO Priority |
| :--- | :--- | :--- | :--- |
| `/` | `HomePage` → `HomeClient` | `IntroExperience` → `PersonalBridge` → `HorizontalTrack` (WHAT, FOR, METHOD, POSITION) → `ContactResolution` | 1.0 |
| `/work` | `WorkPage` | `WorkPreview` (FilmSelector + Archive), `ContactResolution` | 0.9 |
| `/method` | `MethodPage` | `FourRInteractiveObject` (4R Lifecycle), `ContactResolution` | 0.8 |
| `/about` | `AboutPage` | `PortraitMoment`, `PositioningStatement`, `ContactResolution` | 0.8 |
| `/contact` | `ContactPage` | `ContactResolution` | 0.7 |
| `/horizontal` | `HorizontalPage` | Isolated 6-beat horizontal narrative demonstration | 0.6 |

---

## Homepage 3-Stage Composition (Scroll Flow)

```
STAGE 1: VERTICAL HERO & INTRO
  1. IntroExperience (Signature handwriting mask reveal → Showreel layer → Site entry handoff)
  2. PersonalBridge (Living portrait marquee with 60fps physics + CenterOutText editorial reveal)

STAGE 2: CONTINUOUS HORIZONTAL RUNWAY (HorizontalTrack on Desktop)
  3. WorkPreview (02 WHAT: 9:16 FilmSelector with curved 3D rotary rail + WorkEnvironment)
  4. WhoIAmFor (03 FOR: 4 non-card recognition points + ForEnvironment corridor)
  5. FourRInteractiveObject (04 METHOD: 4R interactive artifact + MethodEnvironment)
  6. PositioningStatement (05 POSITION: Philosophical quote climax + PositionEnvironment)

STAGE 3: VERTICAL RESOLUTION
  7. ContactResolution (06 CONTACT: Charcoal → Off-White smooth color inversion, Cal.com, WhatsApp, email)
```

---

## Major Subsystems
- **3D Spatial World**: `SpatialWorld` (`perspective: 1400px`, `preserve-3d`) + `Layer0` base layer + 4 section-specific spatial environments.
- **Continuous Horizontal Runway**: Translates vertical window scroll into smooth horizontal travel for middle sections on desktop (`>=1024px`).
- **Dual Cursor Engine**: `CustomBlendCursor` (`mix-blend-mode: difference`) + `AsciiCursor` canvas trail.
- **Proximity Navigation**: `EditorialLineNavigation` on desktop with real-time RAF proximity falloff calculation.
- **Accessible Contact Dialog**: `ConnectWithMe` portaled modal (`z-[100]`) with direct mailto note compiler.
- **SEO & Social Graph**: Comprehensive JSON-LD structured data (`Person`, `WebSite`, `VideoObject`) + dynamic sitemap & robots.

---

## Source of Truth Hierarchy
```
CURRENT CODEBASE                    ← highest authority
      ↓
CURRENT CONTENT/DATA FILES (content/)
      ↓
CURRENT DOCUMENTATION (files/00-14)
      ↓
ARCHIVED SPECIFICATION (files/archive/)
      ↓
HISTORICAL CONVERSATION              ← lowest authority
```

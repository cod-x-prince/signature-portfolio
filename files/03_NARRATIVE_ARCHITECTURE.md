# SOURCE OF TRUTH HIERARCHY
1. CURRENT CODEBASE (highest authority)
2. CURRENT CONTENT/DATA FILES
3. CURRENT DOCUMENTATION
4. ARCHIVED SPECIFICATION
5. HISTORICAL CONVERSATION / ASSUMPTION (lowest authority)

# Homepage Narrative Architecture

## 1. Overall Narrative Sequence

The homepage is organized into a **3-stage psychological progression** engineered to build authentic creative trust before asking for client action:

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ STAGE 1: VERTICAL HERO & INTRO                                                  │
│   00 INTRO       ── IntroExperience (Handwritten signature SVG → Showreel reveal)│
│   01 WHO         ── PersonalBridge (Living portrait marquee + CenterOutText)    │
└─────────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼ (Scroll down into Desktop Runway)
┌─────────────────────────────────────────────────────────────────────────────────┐
│ STAGE 2: CONTINUOUS HORIZONTAL RUNWAY (HorizontalTrack)                         │
│   02 WHAT        ── WorkPreview (9:16 FilmSelector + Archive + WorkEnvironment) │
│   03 FOR         ── WhoIAmFor (4 recognition points + ForEnvironment)           │
│   04 METHOD      ── FourRInteractiveObject (4R Lifecycle + MethodEnvironment)   │
│   05 POSITION    ── PositioningStatement (Climax quote + PositionEnvironment)  │
└─────────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼ (Exit Runway into Final Climax)
┌─────────────────────────────────────────────────────────────────────────────────┐
│ STAGE 3: VERTICAL CONTACT RESOLUTION                                            │
│   06 CONTACT     ── ContactResolution (Smooth Charcoal → Off-White Inversion)   │
│                      Booking with Cal.com + Direct inquiry form + WhatsApp      │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Navigational Index (from `content/navigation.ts`):
- `01 WHO` — Anchor: `/#intro`, sectionId: `intro`, Route: `/`
- `02 WHAT` — Anchor: `/#work`, sectionId: `work`, Route: `/work`
- `03 FOR` — Anchor: `/#for`, sectionId: `for`, Route: `/`
- `04 METHOD` — Anchor: `/#method`, sectionId: `method`, Route: `/method`
- `05 POSITION` — Anchor: `/#about`, sectionId: `about`, Route: `/about`
- `06 CONTACT` — Anchor: `/#contact`, sectionId: `contact`, Route: `/contact`

---

## 2. Stage Breakdown & Section Anatomy

### 00 — INTRO EXPERIENCE
- **Component:** `IntroExperience` (`components/experience/IntroExperience.tsx`)
- **Purpose:** Signature reveal → Showreel playback → Seamless site entry handoff.
- **6-State Machine:**
  1. `signature` — Geometry-derived pen-centerline SVG mask reveal (1.6s, ease `[0.76, 0, 0.24, 1]`).
  2. `ready-to-enter` — User gesture target activated ("TAP ANYWHERE TO ENTER").
  3. `video-playing` — Showreel unmutes and plays synchronously on user gesture; "SKIP INTRO ↵" control available.
  4. `video-ended` — Video pauses, non-passive wheel & touch swipe listeners activate ("SCROLL TO ENTER ↓").
  5. `entering-site` — Showreel layer translates `y: -100vh`, `scale: 0.96` (0.85s) smoothly handing off focus to the underlying page.
  6. `complete` — Loader unmounts; body overflow lock is removed.

### 01 — WHO (PersonalBridge & PortraitCycle)
- **Component:** `PersonalBridge` (`components/sections/PersonalBridge.tsx`)
- **Anchor:** `id="intro"`
- **Purpose:** Introduce Parmbeer as a person and establish his core editorial thesis.
- **Key Elements:**
  - **Living Portrait Frame**: Houses `PortraitCycle` with an editorial vertical badge (`"SOME OF ME ↓"`) and hand-drawn SVG line.
  - **PortraitCycle**: Infinite 60fps physics-driven vertical scroll track displaying 10 portraits (`p1-p10.png`). Pauses on hover, accelerates on click.
  - **CenterOutText**: Wave-animated typographic reveal of the core statement:
    > *"I don't just edit. I help founders communicate ideas that deserve to be understood."*
  - **Directional Cue**: Lower right cue link to `#work` (`"WHAT YOU GET ↓"`).

---

### STAGE 2: CONTINUOUS HORIZONTAL RUNWAY (`HorizontalTrack.tsx`)

On desktop viewports (`>=1024px`), `HorizontalTrack` pins the viewport (`h-screen`, `sticky top-0`) and converts vertical scroll progress (`[0, 1]`) into horizontal translation (`[0, -travelDistance]`). On mobile (`<1024px`) or when reduced motion is enabled, it collapses gracefully into clean vertical stacking.

#### 02 — WHAT (WorkPreview & FilmSelector)
- **Component:** `WorkPreview` (`components/sections/WorkPreview.tsx`)
- **Anchor:** `id="work"`
- **Spatial Layer:** `WorkEnvironment` (`components/spatial/WorkEnvironment.tsx`) — Physical Work Installation archetype (`y: [85, 0, -75]`, `opacity: [0, 0.95, 1.0, 0.95, 0]`).
- **Core Feature:** `FilmSelector` — A responsive 9:16 vertical video player accompanied by a shallow curved 3D rotary number rail (`01` through `05`). Includes audio unmuting toggle and expandable editorial metadata (`My Role` and `Creative Approach`).
- **Archive Status:** Editorial holding note (*"COMING INTO FOCUS"*) explaining that the archive reflects authentic client work with zero fabricated metrics.

#### 03 — FOR (WhoIAmFor)
- **Component:** `WhoIAmFor` (`components/sections/WhoIAmFor.tsx`)
- **Anchor:** `id="for"`
- **Spatial Layer:** `ForEnvironment` (`components/spatial/ForEnvironment.tsx`) — Detached Atmospheric Corridor (`y: [55, 0, -45]`, `opacity: [0, 0.35, 0.45, 0.35, 0]`).
- **Structure:** 4 asymmetric non-card recognition points:
  1. *You already show up.*
  2. *You have ideas with real substance.*
  3. *You want a thinking partner.*
  4. *You want post-production off your mind.*
- **Agency Note:** Discreet acknowledgment of selective white-label project collaborations.

#### 04 — METHOD (FourRInteractiveObject)
- **Component:** `FourRInteractiveObject` (`components/sections/FourRInteractiveObject.tsx`)
- **Anchor:** `id="method"`
- **Spatial Layer:** `MethodEnvironment` (`components/spatial/MethodEnvironment.tsx`) — Workspace + Foreground Artifact archetype (`y: [65, 0, -60]`, `opacity: [0, 0.55, 0.70, 0.55, 0]`).
- **Mechanism:** Direct stage selectors (left) drive an evolving editorial artifact (right) representing the 4 stages of the 4R framework:
  1. **Reveal**: *Understand before creating.* ("I can't represent someone I don't understand.")
  2. **Refine**: *Clarity before polish.* ("Remove confusion. Keep meaning.")
  3. **Represent**: *Make the quality visible.* ("Your online presence should match your real-world caliber.")
  4. **Repeat**: *Build consistency without the mental load.* ("Consistency is built through systems, not motivation.")

#### 05 — POSITION (PositioningStatement)
- **Component:** `PositioningStatement` (`components/sections/PositioningStatement.tsx`)
- **Anchor:** `id="about"`
- **Spatial Layer:** `PositionEnvironment` (`components/spatial/PositionEnvironment.tsx`) — Deep Negative-Space Arrival Corridor (`y: [30, 0, -25]`, `opacity: [0, 0.18, 0.28, 0.18, 0]`).
- **Core Climax Quote:**
  > *"I want to become the person clients think with, not just the person they work with."*
- **Supporting Promise:**
  > *"When you press 'stop recording,' you shouldn't have to think about what happens next."*

---

### STAGE 3: VERTICAL RESOLUTION

#### 06 — CONTACT (ContactResolution)
- **Component:** `ContactResolution` (`components/sections/ContactResolution.tsx`)
- **Anchor:** `id="contact"`
- **Interaction:** Full scroll-linked color inversion from Charcoal (`#151515`) to Off-White (`#F1EEE7`) over scroll range `['start end', 'start 35%']`.
- **Copy:** *"Have something worth saying? Let's think about it."*
- **Action Channels:**
  - Primary button: *"Book a discovery call"* (links to `https://cal.com/parmbeer/discovery`).
  - Secondary inline link: *"Email directly"* (`parmbeer@parmbeeredits.com`).
  - Integrated footer copyright & credentials.

---

## 3. Dedicated Isolated Routes

In addition to the canonical homepage, dedicated sub-routes provide focused deep dives:
- `/work` (`app/work/page.tsx`): Focuses purely on `WorkPreview` and `ContactResolution`.
- `/method` (`app/method/page.tsx`): Focuses on `FourRInteractiveObject` and `ContactResolution`.
- `/about` (`app/about/page.tsx`): Features `PortraitMoment` (counter-motion parallax layout), `PositioningStatement`, and `ContactResolution`.
- `/contact` (`app/contact/page.tsx`): Dedicated contact landing page.
- `/horizontal` (`app/horizontal/page.tsx`): A specialized standalone demonstration of the 6-beat horizontal narrative backed by `content/horizontalNarrative.ts` and `components/horizontal/HorizontalExperience.tsx`.

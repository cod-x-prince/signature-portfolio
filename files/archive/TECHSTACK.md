# TECHSTACK.md — Parmbeer Singh Portfolio

**Status:** Direction v2  
**Purpose:** Technical foundation for the luxury editorial / black-gallery experience.

---

## 1. Core Stack

### Framework

- Vite
- React
- TypeScript

Keep the existing stack. There is no need to introduce a heavier framework solely for this portfolio.

### Routing

Use:

- React Router

Routing is required in v1 because the design is explicitly multi-page.

Recommended routes:

```text
/
/work
/method
/about
/contact
```

---

## 2. Styling

Use:

- Tailwind CSS
- CSS variables for the design tokens
- plain CSS for cases where utility classes would reduce clarity

The design tokens are:

```css
--charcoal: #151515;
--charcoal-soft: #202020;
--off-white: #f1eee7;
--off-white-soft: #e7e3db;
--line-dark: rgba(241, 238, 231, 0.18);
--line-light: rgba(21, 21, 21, 0.16);
```

Avoid ad-hoc hex values in components.

---

## 3. Fonts

Use:

- Clash Display
- Playfair Display
- Satoshi

Prefer self-hosting the required font files for performance and privacy.

Suggested responsibilities:

```text
Clash Display → large display typography
Playfair Display → editorial/emotional accents
Satoshi → body/UI/navigation
```

---

## 4. Motion

Use:

- Framer Motion

Primary capabilities required:

- signature loader
- route transitions
- scroll-linked transforms
- contextual cursor transitions
- hero/showreel expansion
- 4R interactive object
- spatial section transitions
- hover states
- shared visual continuity

Do not add GSAP or another motion framework unless a specific requirement genuinely cannot be achieved cleanly with Framer Motion.

---

## 5. Scroll Architecture

Use scroll progress to drive motion where possible.

Potential hooks:

- `useScroll`
- `useTransform`
- `useSpring`

Use transform and opacity rather than expensive layout-triggering properties where possible.

Do not attach unnecessary listeners to every element.

Use intersection/viewport observation for simple reveal behavior when scroll progress is not needed.

---

## 6. Signature Loader

Implement as a dedicated component:

```text
SignatureLoader
```

Responsibilities:

- signature reveal
- timed transition into hero
- reduced-motion fallback
- avoid blocking the page longer than necessary

The loader should not become an artificial performance bottleneck.

---

## 7. Contextual Cursor

Dedicated component:

```text
ContextualCursor
```

Architecture:

```text
default
play
click
hold
open
view
```

The cursor state should be controlled through a shared interaction context or simple lightweight state layer.

Do not build global cursor calculations that cause unnecessary React re-renders.

---

## 8. Video Strategy

The hero showreel is the most important media asset.

### Requirements

- use a poster/still before playback
- do not autoplay with sound
- only activate sound after user interaction
- optimize encoding
- use responsive delivery when possible
- preload only what is necessary

For larger future case studies, use a video platform such as:

- Mux
- Cloudflare Stream

instead of committing large raw files to the Git repository.

---

## 9. Media

Use:

- AVIF/WebP for suitable raster images
- responsive image sizes
- explicit dimensions to prevent layout shift
- lazy-loading for below-the-fold imagery
- prioritized loading for hero media

The single portrait can be optimized aggressively without visibly reducing quality.

---

## 10. 4R Interactive Object

Dedicated component:

```text
FourRInteractiveObject
```

State model:

```ts
type FourRStage = "reveal" | "refine" | "represent" | "repeat";
```

The component should derive its visual state from scroll progress and intentional pointer interaction.

Keep the 4R content in typed content data instead of hardcoding it into the presentation layer.

---

## 11. Page Transitions

Dedicated component:

```text
PageTransition
```

Requirements:

- route-aware
- direction-aware where useful
- shared visual anchors where appropriate
- reduced-motion fallback

Possible implementation:

```text
AnimatePresence
+
location key
+
direction state
```

Do not delay navigation unnecessarily.

---

## 12. Navigation

Dedicated components:

```text
FloatingNavigation
MenuOverlay
```

Requirements:

- keyboard accessible
- focus trapped appropriately while menu is open
- ESC closes menu
- route changes trigger spatial transition
- touch-friendly targets

---

## 13. Content Architecture

No CMS required for v1.

Use typed content:

```text
src/content/
├── fourR.ts
├── philosophy.ts
├── work.ts
├── navigation.ts
└── site.ts
```

This keeps the current site easy to update.

When the project archive becomes large, reassess MDX or a CMS.

---

## 14. Suggested Component Structure

```text
src/
├── components/
│   ├── SignatureLoader.tsx
│   ├── ContextualCursor.tsx
│   ├── FloatingNavigation.tsx
│   ├── MenuOverlay.tsx
│   ├── PageTransition.tsx
│   ├── HeroShowreel.tsx
│   ├── PositioningStatement.tsx
│   ├── PortraitMoment.tsx
│   ├── Philosophy.tsx
│   ├── FourRInteractiveObject.tsx
│   ├── WorkPreview.tsx
│   ├── FeaturedWork.tsx
│   ├── FinalCTA.tsx
│   └── Media.tsx
│
├── pages/
│   ├── Home.tsx
│   ├── Work.tsx
│   ├── Method.tsx
│   ├── About.tsx
│   └── Contact.tsx
│
├── content/
│   ├── fourR.ts
│   ├── philosophy.ts
│   ├── work.ts
│   ├── navigation.ts
│   └── site.ts
│
├── styles/
│   ├── tokens.css
│   └── globals.css
│
└── App.tsx
```

---

## 15. Accessibility

Required:

- semantic HTML
- keyboard navigation
- visible focus state
- reduced-motion mode
- media labels
- accessible menu controls
- no interaction that depends exclusively on hover

On touch devices, provide equivalent tap behavior for important interactions.

---

## 16. Performance

Target:

**Lighthouse Performance ≥ 90 on mobile**

Watch especially:

- hero video
- large fonts
- route transitions
- high-resolution portrait
- JavaScript bundle size

Avoid:

- loading unnecessary libraries
- loading hidden videos immediately
- massive uncompressed images
- blocking font requests
- expensive continuous cursor computations

---

## 17. Testing

Before launch:

### Functional

- all routes
- all navigation states
- video play/sound behavior
- contextual cursor
- page transitions
- 4R states
- contact links

### Responsive

Test at least:

- 375px
- 390px
- 768px
- 1024px
- 1440px+

### Accessibility

- keyboard-only navigation
- reduced motion
- contrast
- focus visibility
- screen-reader labels for important interactive controls

### Performance

Run Lighthouse mobile before release.

---

## 18. Hosting

Use:

- Vercel
- GitHub

Keep preview deployments enabled.

Use Lighthouse CI when the project is stable enough to enforce the budget automatically.

---

## 19. AI / Backend

No AI concierge in the default v1 build.

No backend is required for the portfolio itself unless needed for:

- form submission
- scheduling integration
- analytics

If an AI concierge is introduced later, its API key must remain server-side.

---

## 20. Core Technical Principle

The implementation should be technically sophisticated enough to create the intended experience, but simple enough that the site remains fast and maintainable.

> **Build complexity into the experience, not into the architecture.**

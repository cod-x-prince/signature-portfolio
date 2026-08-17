# DESIGN.md — Parmbeer Singh Portfolio

**Status:** Direction v2 — Luxury Editorial Studio / Black Gallery  
**Owner:** Parmbeer Singh

---

## 0. Design North Star

The website should feel like entering **Parmb​eer Singh's world**, not opening a conventional editor portfolio.

The core experience is:

> **Luxury editorial studio × black gallery × personal digital experience**

The site must communicate:

- thoughtful
- human
- modern
- clean
- cinematic
- art-directed
- memorable
- trustworthy

The visitor should leave with:

> **“I can trust this guy with my brand.”**

The deeper positioning is:

> **I want to become the person clients think with, not just the person they work with.**

The website is not designed to prove that Parmbeer knows editing software. It is designed to make the quality of his thinking, taste, communication, and work immediately felt.

---

## 1. Audience and Single Job

### Primary audience

Founders, entrepreneurs, business owners, podcast hosts, educators, and professionals building a personal brand.

They value:

- clarity over hype
- long-term brand building
- thoughtful communication
- quality
- strategic thinking
- trust

They are not primarily looking for:

- cheap editing
- viral-trend chasing
- “fancy transitions”
- software flexes

### The site's job

Within the first few moments, the site should communicate:

> **This person understands how I think and can represent my brand well.**

The site should then move the visitor toward one primary action:

**Start a conversation / book a discovery call.**

The experience should qualify visitors without becoming aggressive or sales-heavy.

---

## 2. Brand Experience

### Desired feeling

The site should feel:

**Editorial**  
Like a contemporary magazine, gallery, or creative studio.

**Cinematic**  
Video and motion are central to the experience.

**Personal**  
The visitor should know who they are going to work with.

**Physical**  
Motion should have weight and spatial presence.

**Experimental**  
The interface can surprise the visitor, but the experimentation must remain clean and intentional.

**Restrained**  
No visual effect should exist purely to demonstrate technical ability.

### Design principle

> **Memorable does not mean complicated.**

The site should be memorable because the composition, typography, imagery, motion, and interaction feel intentional.

---

## 3. What the Design Must NOT Be

Do not use visual metaphors or UI language that directly announces “video editor.”

### Explicitly avoid

- editing timelines
- playheads
- timecode dashboards
- NLE interfaces
- film-strip UI
- “RAW → FINAL” layouts
- “CUT / SCENE / FRAME” terminology
- fake production dashboards
- camera-recording motifs
- generic SaaS cards
- dashboard grids
- neon gradients
- glowing blobs
- excessive glassmorphism
- heavy 3D decoration
- glitch effects used for decoration
- random parallax
- animation for animation's sake
- generic agency language
- fake testimonials or fake results
- placeholder case studies presented as real work

The craft should be **felt through the quality of the experience**, not explained through editor-specific metaphors.

---

## 4. Visual Language

### Core visual metaphor

There is **no single literal visual metaphor**.

Instead, the experience borrows from:

- luxury editorial design
- gallery installations
- cinematic title sequences
- modern creative studios
- high-end personal portfolios

The site should behave like a curated digital exhibition.

### Layout language

Use:

- oversized typography
- asymmetrical compositions
- generous negative space
- full-bleed media when appropriate
- deliberate cropping
- strong horizontal and vertical relationships
- layered editorial compositions
- spatial objects
- restrained hairlines
- visually quiet interface chrome

The layout should not feel like a collection of components. It should feel composed.

---

## 5. Colour System

Use a restrained two-tone palette.

### Primary

```css
--charcoal: #151515;
--charcoal-soft: #202020;
--off-white: #f1eee7;
--off-white-soft: #e7e3db;
--line-dark: rgba(241, 238, 231, 0.18);
--line-light: rgba(21, 21, 21, 0.16);
```

### Rules

- No accent colour in the core visual system.
- Do not introduce neon accents.
- Do not introduce gradients as a primary design device.
- Video and photography are allowed to introduce their own colour.
- Charcoal should be the dominant environment for the hero and major visual sections.
- Off-white should be used for contrast, editorial sections, and the final contact experience.
- Text contrast must remain WCAG AA compliant.

The palette should feel expensive because it is restrained.

---

## 6. Typography

Use three typefaces with clear responsibilities.

### Clash Display

**Primary display voice.**

Use for:

- hero typography
- huge section statements
- major headlines
- the name “PARMBEER SINGH” when it acts as an identity element
- large editorial labels

### Playfair Display

**Editorial / emotional voice.**

Use sparingly for:

- selected words
- philosophical statements
- intimate or personal passages
- occasional contrast within large headlines

Do not use Playfair for all body text.

### Satoshi

**Functional / reading voice.**

Use for:

- body copy
- navigation
- buttons
- labels
- metadata
- supporting descriptions
- forms
- small interface text

### Typography principle

> **Clash = authority**  
> **Playfair = humanity / editorial emotion**  
> **Satoshi = clarity**

The visual hierarchy should come from contrast in scale, weight, position, and whitespace rather than decoration.

---

## 7. Logo / Name Treatment

The primary identity is:

# PARMBEER SINGH

Do not replace the name with:

- PB
- a generic monogram
- a default icon
- a corporate wordmark

The full name should be able to appear in different scales and placements.

Examples of behavior:

- small and quiet in navigation
- oversized as an editorial element
- partially cropped at the viewport edge
- used as a transition anchor between pages
- repeated sparingly as a signature identity device

The name itself is the brand mark.

---

## 8. Signature Loader

The opening loader is a signature brand interaction.

### Concept

Parmb​eer's signature is smoothly drawn/written on screen.

It should feel:

- personal
- tactile
- quiet
- premium
- intentional

It should **not** look like a technical loading percentage.

### Motion

1. Charcoal environment appears.
2. Signature begins to write.
3. Stroke finishes naturally.
4. The signature becomes part of the transition into the hero.
5. The hero is revealed without a hard page refresh feeling.

### Rules

- No “Loading 74%”.
- No spinner.
- No progress bar.
- No glitch.
- No excessive easing theatrics.
- Must respect `prefers-reduced-motion`.
- On reduced motion, show the completed signature and continue immediately.

The loader should become one of the site's recognizable signatures.

---

## 9. Hero

The hero is **showreel-first**.

The showreel should dominate the first viewport.

### Priority order

1. Showreel
2. Parmbeer Singh identity
3. Positioning statement
4. Primary action

The hero should not begin with a wall of text.

### Core positioning copy

Use the existing brand statement:

> **I don't edit videos. I help people communicate ideas that deserve to be understood.**

Supporting positioning may include:

> **I want to become the person clients think with, not just the person they work with.**

The phrase about the “Stop Recording” responsibility can be used later as supporting copy, not as the main visual hero statement.

### Hero composition

The showreel should occupy approximately 60–75% of the visual emphasis.

Typography should create a relationship with the video rather than sit in a standard centered hero stack.

Possible composition patterns:

- large video centered with typography anchored around it
- video offset to one side with oversized type balancing the opposite side
- video partially bleeding beyond a layout boundary
- typography overlapping the visual field without obscuring important footage

Do not make the composition look like a standard YouTube embed.

---

## 10. Showreel Interaction

### Initial state

- Video is visible.
- Audio is off.
- Use a strong still frame or muted preview state.
- No intrusive controls.

### Hover

Contextual cursor becomes:

**PLAY**

The media can respond subtly to hover through scale, cropping, or spatial movement.

### Click

The showreel should:

- expand spatially
- enable audio
- preserve the surrounding composition
- transition smoothly rather than opening an ugly browser-style modal

The experience should feel like an artwork becoming active.

### Important

Do not autoplay the showreel with sound.

The visitor must intentionally activate audio.

---

## 11. Contextual Cursor

The cursor is part of the interaction language.

### Context examples

```text
PLAY
CLICK
HOLD
OPEN
VIEW
```

The exact label depends on the interaction.

### Cursor behavior

- Small and elegant.
- Never oversized enough to become a visual distraction.
- Context changes should interpolate smoothly.
- Avoid abrupt text replacement.
- Cursor state should respond to proximity and interaction intent.
- On touch devices, the cursor system disappears and native touch interaction remains intact.

The cursor should feel like a natural extension of the interface, not a gimmick.

---

## 12. Scroll and Motion Language

Motion is a major part of the design.

### Motion personality

Use:

- physical
- cinematic
- clean experimental

Do not use:

- poppy
- frantic
- bouncy everywhere
- glitch-heavy
- decorative

### Scroll behavior

Animations should be primarily **scroll-driven**.

Scroll progress can drive:

- scale
- position
- opacity
- cropping
- masking
- typography movement
- image reveals
- spatial transitions
- object transformations

Do not build a site where every element performs a separate entrance animation.

### Principle

> **Scroll should reveal a composition, not trigger a sequence of effects.**

---

## 13. Bi-Directional / Spatial Scrolling

The site is not restricted to only downward movement.

Use a combination of:

- vertical movement
- left-to-right transitions
- right-to-left transitions
- spatial shifts
- controlled lateral movement inside a vertical scroll

### Rule

Direction must have compositional intent.

Do not add horizontal movement merely because it is technically impressive.

Examples:

- a page can enter from the right
- another can leave toward the left
- an interactive section can move laterally while the overall document continues vertically
- a visual object can remain spatially anchored while text changes around it

The user should always maintain orientation.

---

## 14. Page Transitions

The site is multi-page but should feel like one continuous world.

### Main routes

```text
/
/work
/method
/about
/contact
```

Additional case-study routes can be introduced later.

### Transition philosophy

Use **spatial slide + hybrid behavior**.

Different transitions can serve different relationships.

Examples:

**Home → About**

- current composition moves left
- new page enters from the right

**About → Method**

- a visual anchor can remain stable while the surrounding composition transforms

**Method → Work**

- the interactive object gives way to the work archive

**Work → Contact**

- charcoal environment transitions into off-white

### Rules

- No default fade on every route.
- No repeated identical transition in every direction.
- Keep transitions short enough that navigation never feels slow.
- Preserve shared elements where useful.
- Respect `prefers-reduced-motion`.

---

## 15. Navigation

Navigation should be floating and minimal.

### Default

A restrained floating control contains:

**PARMBEER SINGH**

and a compact menu trigger.

### Open state

The menu becomes a spatial editorial overlay:

```text
WORK
METHOD
ABOUT
CONTACT
```

Do not use a conventional dropdown.

The menu should feel like opening another room of the same digital space.

### Navigation rules

- Always accessible.
- Keyboard accessible.
- Visible focus state.
- No unnecessary utility links.
- Primary CTA remains clear but not aggressive.

---

## 16. 4R Method — One Interactive Editorial Object

The 4R Method remains:

1. Reveal
2. Refine
3. Represent
4. Repeat

Do not present these as four generic cards.

### Core concept

Create **one interactive editorial artifact/object**.

The object changes state as the user moves through the four principles.

The visitor should discover the method rather than simply read four boxes.

### State behavior

#### Reveal

Understand the founder, audience, and message.

#### Refine

Remove confusion and keep meaning.

#### Represent

Make the quality of the business visible through content.

#### Repeat

Create a system that removes the ongoing mental burden.

### Interaction

The object can transform through:

- scale
- material-like changes
- typography
- spatial arrangement
- image relationships
- controlled morphing

The transition between states should feel continuous.

### Important

Do not make the object a literal editor, timeline, folder, or dashboard.

It should feel like an **editorial artifact**.

---

## 17. Work / Portfolio

The case-study archive is intentionally incomplete in v1.

Do not fabricate volume.

### Current state

Use a clear but art-directed holding state such as:

> **COMING INTO FOCUS**

or

> **THE ARCHIVE IS TAKING SHAPE.**

Then feature the strongest current piece.

### Future state

Each project can evolve into a deeper story:

- context
- problem
- thinking
- creative treatment
- final work
- outcome

Do not present projects merely as:

> client name + thumbnail + “video editing”

The work should demonstrate thought and taste.

---

## 18. About

The About section should be creator-led.

Use **one real photograph** so the visitor knows who they are going to work with.

The image should feel:

- personal
- candid
- editorial
- human

Do not turn it into a corporate headshot block.

### About content

Focus on:

- worldview
- why Parmbeer does this
- how he thinks about communication
- trust
- representation
- clarity

Avoid a resume-like chronology unless it becomes relevant later.

---

## 19. Philosophy

The site should communicate these principles without turning them into a corporate “values” grid:

- clarity over hype
- trust over attention
- content as representation
- editing serves communication
- systems create freedom
- quality of thinking deserves quality of communication

Use large editorial statements, short paragraphs, and spatial composition.

Avoid six identical cards.

---

## 20. Contact

The final contact experience should feel like a resolution.

Move toward an off-white environment.

Possible core statement:

> **Have something worth saying?**

Then:

> **Let's think about it.**

Primary action:

**Book a discovery call**

Secondary action:

**Email directly**

The contact section should be intentionally minimal.

---

## 21. Responsive Behavior

The design is desktop-art-directed but must work on mobile.

### Mobile priorities

- Showreel remains the first visual priority.
- Typography scales fluidly.
- Horizontal movement becomes touch-safe.
- Contextual cursor is disabled.
- Navigation becomes simple and reliable.
- Spatial compositions collapse intentionally rather than being squeezed.
- No section should require precision hover behavior to understand the content.

### Important

Do not create a desktop site and simply stack it on mobile.

Mobile should be treated as a designed experience.

---

## 22. Accessibility

Required:

- WCAG AA contrast
- visible keyboard focus
- semantic HTML
- accessible navigation
- keyboard-operable interactive elements
- meaningful labels for media controls
- captions/transcript where appropriate
- `prefers-reduced-motion` support

### Reduced motion

When reduced motion is enabled:

- skip signature animation
- remove large spatial transitions
- reduce scroll-linked transforms
- preserve the final visual states
- keep navigation fully usable

---

## 23. Performance

The site is media-heavy, so performance is a design constraint.

### Requirements

- Target Lighthouse Performance ≥ 90 on mobile.
- Optimize poster images.
- Use WebP/AVIF where appropriate.
- Lazy-load non-critical media.
- Use responsive image sizes.
- Avoid loading every video on initial page load.
- Load the hero media as a deliberate priority.
- Use lightweight video hosting/adaptive streaming for larger media.
- Keep animation calculations efficient.

The site should feel immediate even though the design is immersive.

---

## 24. Component / Interaction Architecture

Suggested conceptual components:

```text
App
├── SignatureLoader
├── FloatingNavigation
├── ContextualCursor
├── PageTransition
├── Home
│   ├── HeroShowreel
│   ├── PositioningStatement
│   ├── PortraitMoment
│   ├── Philosophy
│   ├── FourRObjectPreview
│   ├── WorkPreview
│   └── FinalCTA
├── Work
│   ├── WorkIntro
│   ├── FeaturedWork
│   └── ArchiveState
├── Method
│   └── FourRInteractiveObject
├── About
│   ├── Portrait
│   └── Philosophy
└── Contact
```

Use shared layout primitives rather than duplicating visual logic across pages.

---

## 25. Technical Motion Guidance

The implementation should prefer:

- Framer Motion
- React Router
- scroll progress hooks
- transform interpolation
- shared layout transitions where appropriate
- CSS transitions for simple hover states

Avoid adding another animation library unless a concrete interaction cannot be implemented cleanly with the existing stack.

### Motion rule

Every major motion sequence should answer:

> **What does this motion communicate?**

If the answer is only “it looks cool,” remove it.

---

## 26. Content Density

The website should be visually led.

Do not expose every piece of strategy copy immediately.

Use progressive disclosure.

### Layer 1

Very short statements.

### Layer 2

Supporting explanation.

### Layer 3

Deeper detail when the visitor intentionally explores.

The 4R Method is especially important here: the full internal method can remain available, but the first read should be simple.

---

## 27. Proof and Trust

The site should never manufacture proof.

Use:

- real work
- real photo
- real testimonials when available
- real project stories when ready

Do not invent:

- client logos
- fake statistics
- fake awards
- fake testimonials
- exaggerated growth numbers

Trust is part of the product.

---

## 28. Design QA Checklist

Before shipping, verify:

### Visual

- [ ] Charcoal + off-white dominate the palette
- [ ] No accent colour has crept into the system
- [ ] Clash Display / Playfair / Satoshi responsibilities are respected
- [ ] Hero is showreel-first
- [ ] Typography and video have equal visual intelligence
- [ ] Layout feels editorial rather than dashboard-like
- [ ] Personal photo appears intentionally
- [ ] No editor-software metaphors appear

### Interaction

- [ ] Signature loader feels personal
- [ ] Showreel activates intentionally
- [ ] Contextual cursor transitions smoothly
- [ ] Scroll interactions feel physical
- [ ] Horizontal and vertical movement have purpose
- [ ] Page transitions feel spatial and continuous
- [ ] 4R uses one interactive editorial artifact

### Content

- [ ] Positioning is immediately understandable
- [ ] “Think with” positioning is represented
- [ ] No fake case studies
- [ ] Work archive communicates its current state honestly
- [ ] CTA is clear
- [ ] Tone is calm, direct, human, and thoughtful

### Technical

- [ ] Mobile is intentionally designed
- [ ] Keyboard navigation works
- [ ] Reduced motion works
- [ ] Video loading is optimized
- [ ] Lighthouse mobile performance target is respected
- [ ] Route transitions do not make navigation feel slow

---

## 29. Final Design Statement

The final experience should feel like:

> **A contemporary editorial studio built around one person, one point of view, and the quality of the ideas being communicated.**

It should not look like a software portfolio.

It should not look like a SaaS landing page.

It should not look like an agency template.

It should feel like **Parmb​eer Singh**.

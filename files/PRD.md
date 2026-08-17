# PRD — Parmbeer Singh Portfolio Website

**Status:** Direction v2  
**Owner:** Parmbeer Singh

---

## 1. Product Vision

A personal portfolio experience that makes ambitious founders trust Parmbeer with their content before speaking to him.

The site should feel like:

> **Luxury editorial studio × black gallery × personal digital experience**

The site is not primarily selling video editing as a technical service.

It is selling:

**clarity + representation + trust + a dependable creative relationship.**

---

## 2. Primary Job

The website has one primary job:

> **Make visitors feel that Parmbeer understands how they think and can be trusted with their brand.**

Secondary job:

Convert qualified visitors into discovery calls.

---

## 3. Target Audience

### Primary

- founders
- entrepreneurs
- business owners
- podcast hosts
- educators
- professionals building a personal brand

### Mindset

They:

- value clarity over hype
- care about long-term reputation
- see content as an investment
- want thoughtful communication
- expect quality
- prefer strategic partnership over commodity outsourcing

### Explicitly not for

- price shoppers
- people chasing viral trends
- people mainly looking for flashy transitions

---

## 4. Product Goals

1. Make the positioning land within the first few moments.
2. Make the showreel and creative quality immediately visible.
3. Introduce Parmbeer as a real person, not an anonymous service provider.
4. Make the 4R Method understandable through an interactive experience.
5. Show current work honestly without fabricating portfolio volume.
6. Create a memorable, art-directed interaction system.
7. Make booking a conversation easy.
8. Maintain strong performance and accessibility despite heavy media and motion.

---

## 5. Experience Principles

### Showreel first

The showreel dominates the opening experience.

### Human

One real portrait is used intentionally.

### Editorial

The site behaves like a curated visual publication or gallery.

### Spatial

Pages and sections transition through space.

### Interactive

Scroll, hover, click, and navigation meaningfully affect the composition.

### Restrained

Interaction must never become visual noise.

### Honest

No fake work, testimonials, statistics, awards, or outcomes.

---

## 6. User Journey

### 01 — Arrive

Visitor sees the signature loader and immediately enters the showreel-led hero.

### 02 — Recognize

Visitor understands the quality and positioning.

### 03 — Meet

Visitor sees who Parmbeer is.

### 04 — Understand

Visitor encounters the 4R philosophy through the interactive artifact.

### 05 — Explore

Visitor explores current work.

### 06 — Trust

Visitor understands how the working relationship operates.

### 07 — Act

Visitor books a discovery call or emails directly.

---

## 7. Site Structure

### `/`

Homepage

- Signature loader
- Floating navigation
- Showreel hero
- Positioning
- Personal moment
- Philosophy
- 4R preview
- Work preview
- Final CTA

### `/work`

- Work introduction
- Featured current work
- “Coming Into Focus” archive state
- Future case-study entries

### `/method`

- Full 4R interactive editorial object

### `/about`

- Portrait
- Personal positioning
- Philosophy
- Why Parmbeer does this

### `/contact`

- Minimal contact experience
- Booking CTA
- Email fallback

---

## 8. Hero Requirements

### Visual

The showreel should occupy approximately 60–75% of the visual emphasis.

### Media behavior

Initial:

- visible
- muted
- strong poster/still state

Hover:

- contextual cursor shows `PLAY`
- subtle visual response

Click:

- video expands
- sound becomes active
- surrounding composition transitions spatially

### Copy

Primary:

> I don't edit videos. I help people communicate ideas that deserve to be understood.

Supporting:

> I want to become the person clients think with, not just the person they work with.

Do not overload the first viewport with body copy.

---

## 9. Signature Loader Requirements

The loader is a handwritten signature reveal.

Requirements:

- smooth drawing
- no percentage
- no spinner
- no technical loading UI
- transition into the hero
- reduced-motion fallback

The signature should become part of the brand identity.

---

## 10. 4R Interactive Experience

The 4R Method is:

**Reveal → Refine → Represent → Repeat**

### Requirement

Use one interactive editorial object, not four generic cards.

### Visitor experience

The object changes state as the visitor moves through the method.

### Inputs

- scroll
- pointer movement
- click/tap where useful

### Outputs

- changes in typography
- position
- scale
- imagery
- spatial relationships
- object state

The experience should communicate progression without imitating a software tool.

---

## 11. Work / Case Studies

### v1

Do not require a full case-study archive.

Use:

- one strong current piece
- “Coming Into Focus” / “The Archive Is Taking Shape” state

### v2+

Add deeper project pages when enough real material exists.

Each project should ideally include:

- context
- problem
- thinking
- treatment
- final work
- outcome

No fabricated claims.

---

## 12. About Requirements

Use one real portrait.

The About experience should feel personal, not like a resume.

It should communicate:

- point of view
- philosophy
- trust
- communication
- why the work matters

---

## 13. Navigation Requirements

Navigation is:

- floating
- minimal
- experimental
- spatial

Default:

- `PARMBEER SINGH`
- menu trigger

Open state:

- WORK
- METHOD
- ABOUT
- CONTACT

The menu behaves as an overlay environment, not a dropdown.

---

## 14. Cursor Requirements

Use a contextual cursor where pointer input exists.

States can include:

- PLAY
- CLICK
- HOLD
- OPEN
- VIEW

Requirements:

- smooth interpolation
- subtle visual scale
- no oversized UI
- no abrupt state changes
- disabled on touch devices

---

## 15. Page Transition Requirements

Use React Router for v1.

Transitions should feel spatial.

Supported directions:

- left
- right
- vertical
- context-specific transformations

Do not use the same fade on every route.

Route transitions should preserve a sense of one continuous digital environment.

---

## 16. Scroll Requirements

Scroll-based interaction is a core part of the experience.

Use vertical scrolling as the primary document motion, with controlled lateral/spatial movement inside sections.

Use scroll to drive:

- media crop
- typography movement
- object state
- masks
- transitions
- section reveals

Avoid unnecessary entrance animations.

---

## 17. Contact Requirements

Primary CTA:

**Book a discovery call**

Secondary:

**Email directly**

Contact should be frictionless.

Scheduling provider is still a project decision.

---

## 18. AI Concierge

### v1 status

**Out of scope by default.**

Reason:

The new site already has a high interaction and motion load. A chatbot risks turning the experience into a technology demo and distracts from the personal/editorial character.

Revisit in phase 2 only if there is a clear conversion or support reason.

---

## 19. Non-Goals

v1 is not:

- a client portal
- project-management software
- a CMS-heavy system
- an e-commerce system
- a blog platform
- a fake “agency” website
- a video-editor software showcase
- an AI chatbot showcase

---

## 20. Performance Requirements

- Mobile-first
- Target Lighthouse Performance ≥ 90 on mobile
- Optimize hero media
- Responsive images
- Lazy-load non-critical media
- Avoid loading all videos on initial render
- Efficient motion calculations
- Adaptive video delivery for large files

---

## 21. Accessibility Requirements

- WCAG AA contrast
- keyboard navigation
- visible focus
- semantic HTML
- accessible media controls
- meaningful labels
- reduced-motion fallback
- touch-safe interaction

---

## 22. Success Metrics

Primary:

- qualified discovery calls booked
- qualified inquiry rate

Secondary:

- completion/engagement with the 4R experience
- return visits before booking
- work exploration
- CTA engagement

Do not use raw traffic or time-on-site as standalone success metrics.

---

## 23. Open Items

- [ ] Final hero showreel
- [ ] Final portrait
- [ ] Final contact email
- [ ] Scheduling provider
- [ ] Featured work asset
- [ ] Real testimonials
- [ ] Final case-study material
- [ ] Domain / hosting confirmation

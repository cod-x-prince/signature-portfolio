# SOURCE OF TRUTH HIERARCHY
1. CURRENT CODEBASE (highest authority)
2. CURRENT CONTENT/DATA FILES
3. CURRENT DOCUMENTATION
4. ARCHIVED SPECIFICATION
5. HISTORICAL CONVERSATION / ASSUMPTION (lowest authority)

# Navigation and Contact Architecture

This document specifies the dual-track navigation system, modal dialog interfaces, contact channels, and accessibility standards powering the portfolio.

---

## 1. Dual-Track Navigation Architecture

Two parallel navigation subsystems cater to desktop and touch devices:

### Desktop: `EditorialLineNavigation`
- **File:** `components/navigation/EditorialLineNavigation.tsx` + `.css`
- **Position:** Fixed right edge of viewport (`clamp(24px, 3.2vw, 56px)` from right, `top: 50%`, `translateY(-50%)`).
- **Visual Style:** `mix-blend-mode: difference` ensuring sharp contrast over dark sections, media, and inverted light sections.
- **Active Section Detection:** Driven by `useActiveSection.ts` hook using an `IntersectionObserver` calibrated to a **35% viewport reading line**.
- **Real-Time Proximity Physics:** An uninterrupted 60fps `requestAnimationFrame` loop calculates vertical pointer distance to every nav item:
  - `PROXIMITY_RADIUS = 140px`
  - `LERP_FACTOR = 0.18`
  - Dynamically updates horizontal translation (`--item-shift` up to `26px`), text opacity (`--item-opacity` up to `1.0`), and architectural marker width (`--marker-width` up to `50px`) via direct DOM style mutation with zero React re-renders.
- **Persistent CTA Integration:** Hosts the `ConnectWithMe` persistent trigger at the base of the navigation rail.
- **Status:** 🔒 **LOCKED**.

### Mobile: `FloatingNavigation` & `MenuOverlay`
- **Floating Header (`FloatingNavigation.tsx`):** Fixed top-screen header with hamburger menu button. Visible exclusively on mobile/tablet viewports (`lg:hidden`).
- **Spatial Menu (`MenuOverlay.tsx`):** Full-screen spatial overlay (`z-50`) with image previews that preload before surface translation.
  - Surface transition: `y: 0 → -100vh` (1.1s, ease `[0.76, 0, 0.24, 1]`).
- **Status:** 🔒 **LOCKED**.

### Brand Signature (`BrandSignature.tsx`)
- **Position:** Fixed top-center identity element displaying `"PARMBEER SINGH"`.
- **Visual:** `mix-blend-mode: difference`, `z-40`.
- **Behavior:** Smooth scrolls to `#intro` on the homepage, or navigates to `/#intro` from subpages.
- **Status:** 🔒 **LOCKED**.

---

## 2. Navigational Route Index & Anchors

| Section Numeral | Label | Homepage Anchor | Subpage Route | Description |
| :--- | :--- | :--- | :--- | :--- |
| `01` | `WHO` | `/#intro` | `/` | Introduction, personal bridge, living portrait |
| `02` | `WHAT` | `/#work` | `/work` | Selected work, 9:16 film selector, archive status |
| `03` | `FOR` | `/#for` | `/` | Ideal founder fit & 4 recognition points |
| `04` | `METHOD` | `/#method` | `/method` | The 4R content lifecycle (Reveal, Refine, Represent, Repeat) |
| `05` | `POSITION` | `/#about` | `/about` | Philosophical worldview & core relationship promise |
| `06` | `CONTACT` | `/#contact` | `/contact` | Final contact resolution & booking channels |

---

## 3. Contact System & Connection Pathways

### `ConnectWithMe` Modal Dialog
- **File:** `components/navigation/ConnectWithMe.tsx`
- **Portal Layer:** Renders into `document.body` via React Portal at `z-[100]` with `mix-blend-mode: normal`.
- **Motion:** Opens with `scale: 0.94 → 1.0`, `y: 12px → 0px` (0.32s, ease `[0.16, 1, 0.3, 1]`).
- **3 Primary Connection Pathways:**
  1. **Discovery Call (01 // INQUIRY):** Direct link to [Cal.com](https://cal.com/parmbeer/discovery).
  2. **Direct Project Note:** Built-in interactive form compiling name, email, and project scope into a pre-formatted mailto link to `parmbeer@parmbeeredits.com`.
  3. **WhatsApp (02 // WHATSAPP):** Direct chat link using `siteConfig.whatsappUrl`.
- **Focus & Keyboard Trap:** Focus shifts automatically to the dialog, `Escape` key immediately closes the modal, and clicking outside dismisses cleanly.
- **Status:** 🔒 **LOCKED**.

### `ContactResolution` Section
- **File:** `components/sections/ContactResolution.tsx`
- **Mechanism:** Full scroll-linked color inversion from Charcoal (`#151515`) to Off-White (`#F1EEE7`).
- **Primary CTA Button:** Pill button linking to Cal.com discovery scheduling.
- **Secondary CTA:** Direct email link.
- **Status:** 🔒 **LOCKED**.

---

## 4. Accessibility Standards
- **Keyboard Navigation:** Full Tab/Shift+Tab navigation order across all interactive elements.
- **Focus Ring:** Consistent `:focus-visible` styling (`outline: 2px solid var(--off-white)`, `outline-offset: 4px`).
- **Screen Reader Support:** Semantic `<header>`, `<main>`, `<nav>`, and `<aside>` landmark regions with invisible `.sr-only` `<h1>` headings on every route.

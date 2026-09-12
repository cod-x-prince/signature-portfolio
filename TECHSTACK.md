# TECHSTACK.md — Production Architecture & Tech Stack

## 1. Core Framework & Runtime
- **Framework**: [Next.js 16.3.1](https://nextjs.org/) (App Router, Server & Client Components)
- **UI Library**: [React 18.3.1](https://react.dev/) + [React DOM 18.3.1](https://react.dev/)
- **Language**: [TypeScript 5.6.3](https://www.typescriptlang.org/) (Strict mode, ES2020 target, JSX preserve)
- **Package Management**: npm (ESM `"type": "module"`)

---

## 2. Styling & Design Tokens
- **Styling Engine**: [Tailwind CSS 3.4.15](https://tailwindcss.com/)
- **PostCSS**: `postcss 8.4.47` + `autoprefixer 10.4.20`
- **Design Tokens**: Defined in `:root` inside `app/globals.css` and bound to Tailwind utility classes in `tailwind.config.ts`.
- **CSS Architecture**: Modular CSS files for specialized components:
  - `app/globals.css` — Global CSS variables, base resets, scrollbar styling, custom cursor visibility rules.
  - `components/navigation/EditorialLineNavigation.css` — Desktop right-rail line navigation styles.
  - `components/ui/AsciiCursor.css` — Canvas container styling for ASCII cursor.
  - `components/ui/OptionWheel.css` — 3D rotary wheel option selector styles.
  - `components/horizontal/horizontal-scroll.css` — Horizontal isolated experience styles.

---

## 3. Motion, Physics & Animation Engine
- **Primary Animation Engine**: [Framer Motion 11.11.17](https://www.framer.com/motion/)
  - `useScroll` & `useTransform` for viewport and section scroll-driven spatial depth.
  - `AnimatePresence` for smooth exit/entry handoffs in modals, dialogs, and video state machines.
  - `useReducedMotion` hook integration across all animated components for WCAG accessibility.
- **High-Performance RAF Physics Loops**:
  - `PortraitCycle` (`components/sections/PortraitCycle.tsx`) — Custom 60fps velocity physics with direct DOM manipulation.
  - `EditorialLineNavigation` (`components/navigation/EditorialLineNavigation.tsx`) — Proximity falloff and marker expansion loop.
  - `CustomBlendCursor` (`components/ui/CustomBlendCursor.tsx`) — 60fps pointer follower.
  - `AsciiCursor` (`components/ui/AsciiCursor.tsx`) — Canvas particle grid update loop.

---

## 4. Typography & Asset Delivery Pipeline
- **Google Fonts (Next/Font)**:
  - `Playfair Display` (400, 600, Normal + Italic) loaded via `next/font/google` with CSS variable `--font-serif`.
- **Fontshare CDN (Preconnected & Crossorigin)**:
  - `Clash Display` (500, 600, 700) for authoritative kinetic headlines.
  - `Satoshi` (400, 500, 700) for high-legibility body and UI controls.
- **Icons**: [Lucide React 0.460.0](https://lucide.dev/)
- **Media Formats**: WebP, AVIF, MP4 (16:9 showreel and 9:16 vertical portfolio videos).

---

## 5. Contact, Scheduling & Communications Pipeline
- **Discovery Scheduling**: [Cal.com](https://cal.com/parmbeer/discovery) integrated via direct links and `ConnectWithMe` portal dialog.
- **Direct Email Intake**: Built-in interactive mailto note compiler in `ConnectWithMe.tsx` sending directly to `parmbeer@parmbeeredits.com`.
- **Direct Messaging**: Dynamic WhatsApp URL generator via `siteConfig.whatsappUrl` using `NEXT_PUBLIC_WHATSAPP_NUMBER`.

---

## 6. SEO, Structured Data & Metadata Architecture
- **JSON-LD Schema**: Embedded in `app/layout.tsx` providing linked schema graphs for:
  - `Person` (`@id: https://parmbeeredits.com/#person`)
  - `WebSite` (`@id: https://parmbeeredits.com/#website`)
  - `VideoObject` (Featured Showreel metadata with video URL and poster)
- **Dynamic SEO Endpoints**:
  - Dynamic `sitemap.ts` (`app/sitemap.ts`) generating `sitemap.xml` with canonical routes and priority scores.
  - Dynamic `robots.ts` (`app/robots.ts`) generating `robots.txt`.
- **Social Meta Tags**: OpenGraph and Twitter Card metadata configured across all routes.

---

## 7. Testing, QA & Code Quality Tooling
- **Static Analysis**: TypeScript 5.6.3 (`npm run typecheck`).
- **Visual QA Automation**: [Puppeteer-core 25.8.0](https://pptr.dev/) test automation scripts in `scripts/final-immersive-qa.mjs` and `scripts/run-qa.mjs`.

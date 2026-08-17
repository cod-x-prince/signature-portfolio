# TECHSTACK.md — Parmbeer Edits

## 1. Core Framework & Build Tooling
- **Framework**: React 18 + TypeScript (Vite bundler)
- **Styling**: Tailwind CSS v3 + CSS Variables (`src/styles/tokens.css`)

## 2. Animation Engine
- **Primary Choreography**: GSAP (`gsap`) + `@gsap/react` + `ScrollTrigger` for full-viewport pinned scroll choreography, kinetic type fragment assembly, and stage handoffs.
- **Secondary Micro-Interactions**: Framer Motion for lightweight UI transitions (modals, concierge drawer open/close).

## 3. Font Asset Pipeline
- **Self-hosted WOFF2 fonts**:
  - `Clash Display (Bold)` via `/public/fonts/ClashDisplay-Bold.woff2`
  - `Satoshi` via `@fontsource/satoshi` or local woff2
  - `IBM Plex Mono` via `@fontsource/ibm-plex-mono`
- Zero third-party CDN requests in `index.html`.

## 4. API & Backend Integrations
- **Concierge AI**: Groq API (`groq-sdk` with Llama-3 models) in `api/concierge.ts` featuring sliding-window IP rate limiting and streaming responses.
- **Lead Intake**: Resend API (`resend`) in `api/contact.ts` for discovery call inquiry dispatches.
- **Video Delivery**: Cloudflare Stream embed players for authentic case study media.

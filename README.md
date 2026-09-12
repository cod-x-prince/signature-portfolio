# Parmbeer Edits — Portfolio

A luxury editorial portfolio and digital exhibition for **Parmbeer Singh**, designed as a luxury editorial studio, black gallery, and personal digital experience for personal-brand founders, CEOs, and operators.

---

## Overview

The portfolio is built as a multi-stage editorial experience to communicate ideas with clarity and visual authority.

Key narrative beats:
1. **Intro & Hero Stage**: Handwritten signature mask reveal transitioning into showreel and living portrait introduction.
2. **Horizontal Runway**: Sticky continuous horizontal translation featuring selected editorial work, fit criteria, the 4R framework (Reveal, Refine, Represent, Repeat), and positioning statement.
3. **Contact & Resolution**: Smooth dark-to-light visual inversion with direct booking and inquiry options.

---

## Tech Stack

- **Framework**: [Next.js 16.3.1](https://nextjs.org/) (App Router, Turbopack, React 18.3.1, ESM)
- **Language**: [TypeScript 5.6.3](https://www.typescriptlang.org/) (Strict Mode)
- **Styling**: [Tailwind CSS 3.4.15](https://tailwindcss.com/) + Custom CSS Variables
- **Animation & Physics**: [Framer Motion 11.11.17](https://www.framer.com/motion/) + RAF loops for 60fps direct-DOM physics
- **Icons**: [Lucide React 0.460.0](https://lucide.dev/)

---

## Project Structure

```
├── app/                  # Next.js App Router (pages, API routes, layout)
├── components/           # UI, spatial, experience, section, & layout components
│   ├── experience/       # IntroExperience & SignatureLoader
│   ├── layout/           # HorizontalTrack & page containers
│   ├── navigation/       # EditorialLineNavigation & ConnectWithMe dialog
│   ├── providers/        # SmoothScrollProvider & transition contexts
│   ├── sections/         # WorkPreview, PersonalBridge, WhoIAmFor, Positioning
│   ├── spatial/          # 3D SpatialWorld & section environments
│   └── ui/               # Custom cursors, orbs, and visual primitives
├── content/              # Typed data models (work, site, fourR, philosophy, navigation)
├── files/                # Architectural & narrative specifications (00_ to 14_)
├── public/               # Static assets, WebP image sets, and delivery videos
└── scripts/              # Infrastructure and asset optimization utilities
```

---

## Development

```bash
# Install dependencies
npm install

# Start local development server (http://localhost:3000)
npm run dev

# Run TypeScript typecheck
npm run typecheck

# Build for production
npm run build

# Start production server
npm run start
```

---

## Environment Variables

The project uses local environment configuration for contact channel routing and discovery call booking:

- `CONTACT_EMAIL`: Recipient email address for direct inquiries.
- `CONTACT_PHONE`: Direct contact telephone string.
- `CAL_URL`: Public Cal.com booking schedule slug.

Copy `.env.example` to `.env.local` for local development setup.

---

## Performance Notes

The codebase incorporates high-frequency rendering and asset optimization strategies:
- **RAF Loop Management**: Direct DOM manipulation for physics animations (`PortraitCycle`) avoiding React state re-render overhead.
- **Media Delivery**: Pre-optimized 1080p WebM/MP4 delivery assets served via `public/media/delivery/` with lazy loading and opt-in playback controls.
- **Canvases & Shaders**: WebGL shader integration (`SlicedWaves`) utilizing OGL context lifecycle controls.
- **Responsive Stacking**: Horizontal runway collapses gracefully to standard vertical layout on viewports under 1024px and for reduced motion preferences.

---

## Deployment

The application is structured for standard serverless or Node.js container deployment supporting Next.js 16 App Router static page generation and dynamic API routes.

---

## License

All rights reserved. Proprietary source code and media assets belonging to Parmbeer Singh.

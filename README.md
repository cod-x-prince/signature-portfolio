<div align="center">

<br />

# PARMBEER SINGH

### Short-Form Video Editor & Creative Partner for Founders

*Two tailored portfolio experiences — an interactive 3D/WebGL **Creatifolio** (`/`) and a zero-bloat, instant-load **Shortfolio** (`/shortfolio`) — powered by token-gated media streaming.*

<br />

[![Live Site](https://img.shields.io/badge/LIVE_SITE-parmbeer.cv-09090C?style=for-the-badge&logo=vercel&logoColor=FAF9F6)](https://parmbeer.cv)
[![Shortfolio](https://img.shields.io/badge/FAST_TRACK-%2Fshortfolio-FF8B4D?style=for-the-badge)](https://parmbeer.cv/shortfolio)
[![Book a Call](https://img.shields.io/badge/BOOK_A_CALL-20_MIN-151515?style=for-the-badge&logo=caldotcom&logoColor=FAF9F6)](https://cal.com/parmbeer-edits)

![Astro](https://img.shields.io/badge/Astro-BC52EE?style=flat-square&logo=astro&logoColor=white)
![React 18](https://img.shields.io/badge/React_18-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=flat-square&logo=framer&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![OGL](https://img.shields.io/badge/OGL_WebGL-111111?style=flat-square&logo=webgl&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)
![FFmpeg](https://img.shields.io/badge/FFmpeg-007808?style=flat-square&logo=ffmpeg&logoColor=white)

</div>

---

## Preview

<div align="center">

<img src="./docs/screenshots/hello-shutter.png" alt="Parmbeer Singh Portfolio — HELLO Editorial Shutter" width="100%" />

<sub><strong><code>HELLO</code> Editorial Shutter</strong> — Multilingual greetings, founder bio, services, experience &amp; direct booking</sub>

</div>

### Selected Reels (`01`–`05`)

<table>
  <tr>
    <td width="20%" align="center">
      <img src="./public/media/delivery/145k-viral-reel-poster.jpg" alt="01 — 145K+ Reel" width="100%" />
      <sub><strong>01 · 145K+ Reel</strong></sub>
    </td>
    <td width="20%" align="center">
      <img src="./public/media/delivery/artmantram-story-poster.jpg" alt="02 — Founder Story" width="100%" />
      <sub><strong>02 · Founder Story</strong></sub>
    </td>
    <td width="20%" align="center">
      <img src="./public/media/delivery/artmantram-village-poster.jpg" alt="03 — Art Village" width="100%" />
      <sub><strong>03 · Art Village</strong></sub>
    </td>
    <td width="20%" align="center">
      <img src="./public/media/delivery/international-client-poster.jpg" alt="04 — International Client" width="100%" />
      <sub><strong>04 · Int'l Client</strong></sub>
    </td>
    <td width="20%" align="center">
      <img src="./public/media/delivery/drishyam-exhibition-poster.jpg" alt="05 — DrishyAM Art" width="100%" />
      <sub><strong>05 · DrishyAM Art</strong></sub>
    </td>
  </tr>
</table>

---

## Experience Architecture

All portfolio reels, client proof, and FAQs are driven from a single source of truth ([`src/content/`](./src/content)) and served across three focused routes:

| Route | Experience | Purpose & Bundle Profile |
| :--- | :--- | :--- |
| <kbd>/</kbd> | **Entry Gate → Creatifolio** | Full-screen choice curtain (`Video Editor (30 sec)` vs `Creative Partner (5 min)` with a 5s auto-select to Shortfolio), signature reveal, showreel, WebGL hero, `HELLO` shutter, 5-column work exhibition, and 3D iPhone proof stage. |
| <kbd>/shortfolio</kbd> | **Shortfolio** | Resume-first, instant-load portfolio built for busy founders and recruiters. Strictly excludes `framer-motion`, `three`, `ogl`, and `draco` chunks for minimal JS overhead and sub-0.001 CLS. |
| <kbd>/faq</kbd> | **FAQ** | Dedicated, crawlable answers covering workflow, turnaround, software stack, and onboarding, paired with `FAQPage` JSON-LD. |

---

## Media Security & Content Protection

Video assets are never exposed as static files in `public/`:

- **Private Storage (`server-media/`):** Watermarked MP4 masters (`© parmbeer.cv` burned in via FFmpeg) live outside `public/` and are traced only into serverless delivery.
- **Short-Lived HMAC Tokens (`/api/media-token`):** Issues 90-second HMAC-SHA256 signed URLs strictly for allowlisted keys (`ALLOWED_MEDIA_KEYS` in [`api/_lib/media-security.ts`](./api/_lib/media-security.ts)) and valid same-origin requests.
- **Byte-Range Streaming (`/api/media`):** Verifies signature, expiration, `Origin`/`Referer`, and `Sec-Fetch-Dest: video` before streaming HTTP `206 Partial Content` responses with `Cache-Control: private, no-store` and `Content-Disposition: inline`.
- **Player Hardening:** Uses `controlsList="nodownload"`, `disablePictureInPicture`, disabled context menus, a live `VideoWatermarkOverlay`, and zero eager token calls until playback is triggered.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework & Language** | Astro (static output), React 18, TypeScript (strict) |
| **Styling & Typography** | Tailwind CSS, self-hosted `Clash Display`, `Satoshi`, and `Playfair Display` |
| **Motion & 3D / WebGL** | Framer Motion, Three.js (`examples/` + Draco decoder), OGL |
| **Backend & Deployment** | Vercel Serverless Functions ([`api/`](./api)), strict CSP & security headers ([`vercel.json`](./vercel.json)) |
| **Testing & Tooling** | ESLint, `astro check` + `tsc --noEmit`, Puppeteer integration suite ([`tests/runner.cjs`](./tests/runner.cjs)) |

---

## Project Structure

```text
├── api/                     Vercel serverless endpoints (/api/media-token, /api/media, /api/leads)
│   └── _lib/                HMAC token signing, allowlist, and server-media stream resolver
├── docs/                    Architecture notes and README screenshots
├── public/                  Static assets, 9:16 posters, self-hosted fonts, 3D models, SEO files
├── server-media/            Watermarked MP4 delivery files (excluded from static public output)
├── src/
│   ├── components/          Intro, Hero, Hello shutter, Work exhibition, Shortfolio, 3D Proof, Footer
│   ├── content/             Single source of truth (work.ts, site.ts, results.ts, faq.ts)
│   ├── hooks/               Signed media hook, reduced-motion, scroll & accordion controllers
│   ├── layouts/             BaseLayout.astro (fonts, meta, JSON-LD)
│   └── pages/               index.astro, shortfolio.astro, faq.astro, sitemap routes
├── tests/                   End-to-end Puppeteer & media-security integration runner
├── astro.config.mjs         Astro build, Vite chunk splitting, and local API dev middleware
└── vercel.json              Security headers, cache rules, redirects, and function file tracing
```

---

## Local Development

**1. Install dependencies** (requires Node.js 20+ and npm):

```bash
git clone https://github.com/cod-x-prince/signature-portfolio.git
cd signature-portfolio
npm ci
```

**2. Configure local signing secret** *(optional — falls back to a local dev secret in [`api/_lib/media-security.ts`](./api/_lib/media-security.ts) if unset)*:

```env
# .env.local
MEDIA_SIGNING_SECRET=your-local-secret-at-least-16-chars
```

**3. Start dev server** (includes local middleware for `/api/media-token`, `/api/media`, and `/api/leads`):

```bash
npm run dev
```

**4. Run checks & production build:**

```bash
npm run typecheck   # Astro check + TypeScript (tsc --noEmit)
npm run lint        # ESLint across workspace
npm run build       # Static production build -> dist/
npm run preview     # Preview built site locally
npm test            # Full Puppeteer & media-security integration suite
```

---

<div align="center">

### Get in Touch

[![Book a Call](https://img.shields.io/badge/Book_a_Call-cal.com%2Fparmbeer--edits-09090C?style=for-the-badge&logo=caldotcom&logoColor=white)](https://cal.com/parmbeer-edits)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-Message-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://wa.me/919906075890?text=Hi%20Parmbeer%2C%20let%27s%20talk%20about%20content.)
[![Instagram](https://img.shields.io/badge/Instagram-@parmbeer.hi-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://instagram.com/parmbeer.hi)
[![Email](https://img.shields.io/badge/Email-contact@parmbeer.cv-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:contact@parmbeer.cv)
[![Contra](https://img.shields.io/badge/Contra-Profile-151515?style=for-the-badge)](https://contra.com/parmbeer_singh_1vx5f674)

</div>
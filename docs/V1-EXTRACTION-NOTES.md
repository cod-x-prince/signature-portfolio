# FORENSIC EXTRACTION & ARCHITECTURAL COMPARISON: V1 vs V2

**Component:** Cinematic Opening Experience (Handwritten Signature & Showreel)  
**Author:** Senior Frontend Architect & Creative Developer  
**Status:** Extracted, Rebuilt, Verified & Tested in `new_folder`  
**Reference Source:** `Parmbeer Portfolio` (V1)  
**Target Package:** `new_folder` (PARMBEER V2 Architecture)

---

## 1. Executive Summary

The cinematic intro and showreel experience represents the critical first interaction of the Parmbeer portfolio. In V1, this sequence was embedded inside monolithic page orchestration (`components/experience/IntroExperience.tsx`) tightly coupled to external global navigation stores (`scrollOwnership.ts`), content registries (`content/work.ts`), and framer-motion progress values.

In **PARMBEER V2**, this experience has been forensically extracted into an independent, self-contained, and hardened module located in `new_folder`.

### Key Metrics Comparison
| Category | V1 Implementation | V2 Implementation (`new_folder`) |
| :--- | :--- | :--- |
| **Project Isolation** | Deeply coupled to site layout & navigation | 100% self-contained runnable Next.js application |
| **Next.js Version** | `16.3.8` *(Critical CVEs)* | `16.4.4` *(0 vulnerabilities, Turbopack optimized)* |
| **Interaction Surface** | `div role="button"` | Native accessible `<button type="button">` with focus rings |
| **Audio Block Policy** | Silent fallback to muted playback | Explicit accessible recovery modal (`Retry with Sound` / `Continue Muted`) |
| **Reduced Motion** | Completely bypassed and skipped intro | Preserves signature statically; respects user deliberate entry |
| **Media Preload & Cover** | Inline video in monolithic component | Dedicated `ShowreelLayer` with error resilience & radial mask |
| **Typing & Hand-off** | Un-typed `onComplete: () => void` | Strongly-typed `onComplete(reason: 'ended' \| 'skipped')` |
| **Automated Verification** | None | Headless Puppeteer E2E suite testing 7 viewports + motion preferences |

---

## 2. V1 Forensic Source Inspection

During the forensic audit of the V1 codebase, the following primary and supporting files were inspected:

1. **`components/experience/IntroExperience.tsx`**
   - *Discovery:* Authoritative implementation of the 6-state loader and video player.
   - *Discovery:* `components/sections/HeroShowreel.tsx` is an empty stub; video is rendered directly inside `IntroExperience.tsx`.
   - *Discovery:* Uses custom SVG pen-centerline trajectory (`mask id="authoritative-signature-mask"`) across `viewBox="100 20 2000 660"`.
   - *Defect in V1:* Lines 207-213 caught browser audio autoplay rejections and silently forced `video.muted = true`, depriving the visitor of the intended audio without notice.
   - *Defect in V1:* Lines 152-156 immediately bypassed the intro on `prefers-reduced-motion: reduce`, skipping the signature entirely.

2. **`components/experience/SignatureLoader.tsx`**
   - *Discovery:* Older, superseded prototype using a handwritten font rather than vector paths. Retained in V1 for historical reference only.

3. **`content/work.ts` & `public/`**
   - *Discovery:* Video configuration specified `videoUrl: '/showreel.mp4'` and `posterUrl: '/v-poster.jpg'`.
   - *Asset Verification:* `public/showreel.mp4` (10,231,968 bytes) and `public/v-poster.jpg` (161,803 bytes) are verified authentic high-bitrate masters.

4. **`components/navigation/scrollOwnership.ts`**
   - *Discovery:* Global scroll locking in V1 relied on an external state machine. In V2, scroll interception (`wheel`, `touchmove`, `keydown`) is encapsulated cleanly within the experience lifecycle.

---

## 3. Detailed Architectural Improvements in V2

### A. Strict Project Isolation
- V1 files remain completely unmodified and read-only.
- V2 resides in `new_folder` as an independent sibling repository with its own `package.json`, `tsconfig.json`, `tailwind.config.ts`, and test harness.

### B. Security Vulnerability Remediation
- Running `npm audit` on V1 identified 10 vulnerabilities, including a **Critical RCE** (`GHSA-2464-fhr4-w9xw`) in `next@16.3.8` involving SVG image processing, as well as high-severity vulnerabilities in dependencies.
- In V2, dependencies were upgraded to `next@^16.4.4` and `puppeteer-core@^25.16.0`.
- Result: **0 vulnerabilities** (`npm audit` clean).

### C. The 6-Phase Cinematic Sequence

1. **Phase 1 — Initial Screen (Zero Flash)**
   - Viewport occupies `100vw × 100vh` in `#111111` charcoal with radial vignette.
   - Underneath, the HTML5 video layer is pre-mounted with `preload="auto"` and `poster="/v-poster.jpg"` to prevent layout shifts.

2. **Phase 2 — Animated Handwritten Signature**
   - Exact vector geometry and pen-centerline mask preserved (`viewBox="100 20 2000 660"`).
   - Pen pathLength draws in `1.6s` with cubic-bezier easing `[0.76, 0, 0.24, 1]`.
   - Smooth seamless final coverage safeguard (`motion.rect`) prevents hairline gaps.
   - Deterministic 1.8s timeout fallback ensures headless browsers and low-power devices never get stuck.

3. **Phase 3 — Concurrent Media Preparation**
   - `ShowreelLayer` tracks `loadeddata`, `canplay`, and `error` events.
   - If media fails to load (e.g. offline or missing source), an accessible `[MEDIA ALERT]` notification appears without crashing the UI.

4. **Phase 4 — TAP ANYWHERE TO ENTER**
   - Replaces V1's non-semantic `div role="button"` with a native accessible `<button type="button">`.
   - Elegantly pulsing uppercase label (`opacity: [0.45, 0.75, 0.45]`, 1.4s period).
   - Full keyboard accessibility: triggered via `Click`, `Touch`, `Enter`, or `Space`.

5. **Phase 5 — Upward Curtain Reveal & Audio Recovery**
   - Synchronous `video.play()` invocation inside the native user gesture.
   - Curtain lifts upward (`y: 0 → -100%`) over `1.1s` with easing `[0.76, 0, 0.24, 1]`.
   - **Audio Autoplay Policy Handling:** If browser policy blocks unmuted audio, V2 presents an `AudioRecoveryModal` with:
     - `Retry with Sound` (re-triggers synchronous play)
     - `Continue Muted` (sets `muted: true` with user consent)

6. **Phase 6 — Full-Screen Showreel & Discrete Skip**
   - Native HTML5 video with `object-fit: cover` and `playsInline`.
   - Discreet `SKIP INTRO ↵` button in bottom-right (`min-h-[44px]` touch target, `z-[60]`).
   - Clean typed handoff via `onComplete(reason: 'ended' | 'skipped')`.

### D. Reduced Motion Architecture
- Conforms to WCAG 2.2 AA standards:
  - Users with `prefers-reduced-motion: reduce` are **never** denied the experience.
  - The signature is displayed statically without the kinetic stroke animation.
  - The curtain transition uses a gentle opacity dissolve instead of a rapid vertical translation.
  - The user retains deliberate control to enter and view the work.

---

## 4. Verification & Testing Matrix

Automated verification is orchestrated by `tests/runner.cjs` using headless Google Chrome (`puppeteer-core`).

| Test Case | Scope | Status | Evidence Artifact |
| :--- | :--- | :--- | :--- |
| **Initial Screen Load** | `#111111` canvas, SVG presence, video element | **PASSED ✓** | `01_phase1_initial_signature.png` |
| **Ready to Enter** | Signature completion, pulsing prompt, button accessibility | **PASSED ✓** | `02_phase2_ready_to_enter.png` |
| **Upward Reveal** | User gesture activation, curtain exit translation | **PASSED ✓** | `03_phase3_upward_reveal.png` |
| **Showreel Playback** | Video display, skip button visibility & contrast | **PASSED ✓** | `04_phase4_showreel_playing.png` |
| **Skip Intro Handoff** | Skip button interaction, video pause, typed callback | **PASSED ✓** | `05_phase5_destination_complete.png` |
| **Replay Experience** | Clean re-mount and state reset without memory leaks | **PASSED ✓** | Verified |
| **Reduced Motion** | Emulated `prefers-reduced-motion: reduce` static render | **PASSED ✓** | `06_reduced_motion_static.png` |
| **Responsive Viewports** | 320px (iPhone SE), 375px, 390px (iPhone 14), 768px (iPad), 1024px, 1440px (Desktop), 1920px (FHD) | **PASSED ✓** | `viewport_*.png` (7 files) |
| **Typecheck** | Strict TypeScript compilation (`tsc --noEmit`) | **PASSED ✓** | 0 errors |
| **Production Build** | Next.js 16.4.4 App Router static compilation | **PASSED ✓** | 0 errors |
| **Security Audit** | `npm audit` vulnerability scanning | **PASSED ✓** | 0 vulnerabilities |

---

## 5. Architectural Recommendations for Future V2 Tracks

1. **Section Transition Provider Integration:** When the downstream sections (Hero, Living Portrait, 4R Method) are extracted, connect `IntroExperience`'s `onComplete` handler to the unified section coordinator.
2. **Web Audio API Metering:** Consider adding a subtle audio level visualizer to confirm active audio playback on luxury audio devices.
3. **HTTP Range Requests:** Ensure production CDN servers support `Accept-Ranges: bytes` for fast scrub seeking on mobile connections.

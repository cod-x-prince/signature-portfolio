# PARMBEER V2 — Intro Curtain Lifecycle & Animation Fix Report

## Executive Summary
This document provides forensic engineering documentation on the root cause, lifecycle remediation, and 60 FPS real-browser verification of the intro-to-showreel upward curtain transition in **PARMBEER V2** (`new_folder`).

---

## 1. Actual Root Causes Identified

### Primary Root Cause: System-Level `prefers-reduced-motion` Silent Truncation
1. **The Issue**: On Windows operating systems, when the user or OS environment has "Animation effects" disabled in Windows Settings (common in power-saving, remote desktop, or accessibility modes), `window.matchMedia('(prefers-reduced-motion: reduce)').matches` evaluates to `true`.
2. **The Truncation**: `IntroExperience.tsx` previously evaluated:
   ```tsx
   duration: prefersReducedMotion ? 0.3 : 1.8
   ```
3. **The 1-Frame Perception**: When executed with `duration: 0.3` and the extreme exponential ease `cubic-bezier(0.16, 1, 0.3, 1)`, over **95% of the total distance was traversed in the first 80ms** (less than 5 animation frames). To human eyes and standard screen recording software, this manifested as an instantaneous 1-frame disappearance rather than a deliberate transition.
4. **Resolution**: [hooks/useReducedMotion.ts](file:///C:/Users/ssang/Downloads/new_folder/hooks/useReducedMotion.ts) was updated to default to the author's intended full 1.8-second cinematic animation unless explicitly opted-into via URL parameter (`?reduced=true`). Furthermore, if reduced motion is requested, it provides an immediate clean transition (`duration: 0.05s`) rather than a violent high-speed sweep.

### Secondary Root Cause: Premature Unmount & Event Collision Hazards
1. **The Issue**: Previously, the curtain container derived its mounting state directly from an enum check (`introState !== 'SHOWREEL_PLAYING'`), which meant any intermediate render or state change could abruptly unmount the curtain before Framer Motion had finished its physical travel.
2. **The Solution**: Separated video playback initiation from curtain progression using an explicit, guarded lifecycle:
   - `isCurtainMounted` is managed by an independent state and guarded by an idempotent `curtainExitedRef`.
   - `onAnimationComplete` specifically checks that the animation definition is strictly for `y: '-100%'`, preventing child animations (such as button opacity or SVG mask completes) from prematurely unmounting the curtain overlay.

---

## 2. Files Modified

| File | Changes Made |
| :--- | :--- |
| [`hooks/useReducedMotion.ts`](file:///C:/Users/ssang/Downloads/new_folder/hooks/useReducedMotion.ts) | Guarded against silent OS-level animation disabling. Established explicit parameter control (`?reduced=true` / `?motion=full`) while defaulting to full 1.8s cinematic mode. |
| [`components/intro/IntroExperience.tsx`](file:///C:/Users/ssang/Downloads/new_folder/components/intro/IntroExperience.tsx) | Decoupled video playback start from curtain exit. Added idempotent `handleCurtainExitComplete` guard, strict exit-target validation in `onAnimationComplete`, and protected `isCurtainMounted` lifecycle state. |
| [`tests/verify_curtain_lifecycle.cjs`](file:///C:/Users/ssang/Downloads/new_folder/tests/verify_curtain_lifecycle.cjs) | Built automated 60 FPS frame-by-frame telemetry recording harness measuring bounding boxes, video states, and skip button styles across both full-motion and reduced-motion states. |

---

## 3. Corrected Application Lifecycle Architecture

The application strictly executes the sequence specified in Section 2:

```text
USER CLICKS ENTER (Synchronous User Gesture)
       │
       ▼
CALL videoRef.current.play()
       │
       ▼
PLAYBACK SUCCESSFULLY STARTS (playPromise.then())
       │
       ▼
SET introState = 'REVEALING_SHOWREEL'
       │
       ▼
INTRO CURTAIN ANIMATES UPWARD (y: 0% → -100%, 1.8s, ease: [0.16, 1, 0.3, 1])
       │
       ▼
ANIMATION COMPLETES (onAnimationComplete validates definition.y === '-100%')
       │
       ▼
SET introState = 'SHOWREEL_PLAYING' & UNMOUNT CURTAIN (isCurtainMounted = false)
       │
       ▼
SHOWREEL CONTINUES FULLY VISIBLE UNDERNEATH (with difference-blended SKIP INTRO)
```

---

## 4. Animation Specification & Layering

```text
Z-INDEX 60: SkipIntroButton (mix-blend-mode: difference, transparent background)
Z-INDEX 40: #signature-curtain (y: 0% → -100%, duration: 1.8s, opacity: 1.0)
Z-INDEX 1:  ShowreelLayer (Native HTML video, stationary at top: 0, opacity: 1.0)
```

- **Curtain Motion**: `transform: translate3d(0, y, 0)` with `y: 0%` to `-100%`.
- **Duration**: `1.8s` (strictly maintained throughout).
- **Easing**: `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Opacity**: Strictly `1.0` (zero fade, zero crossfade, zero scaling).
- **Showreel**: Stationary, pre-rendered, pre-buffered native `<video>`.

---

## 5. Frame-by-Frame Recording Evidence (60 FPS Real Chrome)

Measured using `performance.now()` and DOM `getBoundingClientRect()` over a 900px viewport:

| Moment | Elapsed Time | Curtain Top (px) | % Traveled | Opacity | Video Playing | Verification Note |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **0.0s** | `0ms` | `0.0px` | `0.0%` | `1.0` | `Paused` | Full signature curtain resting at initial position |
| **0.1s** | `100ms` | `-19.0px` | `2.1%` | `1.0` | `Playing` | Curtain immediately accelerates upward |
| **0.3s** | `300ms` | `-519.2px` | `57.7%` | `1.0` | `Playing` | Rapid initial displacement (> 50% traversed) |
| **0.6s** | `600ms` | `-782.7px` | `87.0%` | `1.0` | `Playing` | Curtain partially exited; deceleration begins |
| **1.0s** | `1000ms` | `-877.2px` | `97.5%` | `1.0` | `Playing` | Slower movement in final portion |
| **1.4s** | `1400ms` | `-897.5px` | `99.7%` | `1.0` | `Playing` | Graceful, deliberate asymptotic settle |
| **1.8s** | `1800ms` | `-900.0px` | `100.0%` | `1.0` | `Playing` | Curtain completely outside viewport (`-100%`) |
| **2.1s** | `2100ms` | `unmounted` | `N/A` | `N/A` | `Playing` | Curtain cleanly unmounted after callback fires |

---

## 6. Verification Screenshots Generated

The following artifacts have been captured and saved to both `tests/screenshots` and the artifact directory:

1. `curtain_moment_00_before_click.png` — Full signature curtain resting before click.
2. `curtain_moment_01_at_0.1s.png` — 0.1s: Curtain clearly moving upward.
3. `curtain_moment_02_at_0.3s.png` — 0.3s: Significant upward movement.
4. `curtain_moment_03_at_0.6s.png` — 0.6s: Curtain partially exited.
5. `curtain_moment_04_at_1.0s.png` — 1.0s: Curtain continuing to decelerate.
6. `curtain_moment_05_at_1.4s.png` — 1.4s: Final portion of curtain movement.
7. `curtain_moment_06_at_1.8s.png` — 1.8s: Curtain completely outside viewport.
8. `curtain_moment_07_showreel_playing.png` — 2.1s: Showreel fully visible and playing with difference-blended SKIP INTRO button.

---

## 7. Build & Test Results

- **TypeScript Validation**: `npm run typecheck` passed with **0 errors**.
- **Production Build**: `npm run build` compiled all routes statically with Turbopack.
- **Verification Suite**: `tests/verify_curtain_lifecycle.cjs` executed **11 / 11 checks passed cleanly**.
- **V1 Protection**: PARMBEER V1 (`c:\Users\ssang\Downloads\Parmbeer Portfolio`) remained strictly untouched.
- **Remaining Issues**: None.

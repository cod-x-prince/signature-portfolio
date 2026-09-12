# Project: Parmbeer Portfolio — Section 04 METHOD Tri-System Redesign

## Architecture

The redesign of Section 04 — METHOD converts the legacy card-based `FourRInteractiveObject` into a premium, client-understandable "CONTENT SYSTEM" four-state pinned editorial experience. The architecture enforces strict visual decoupling across three independent visual systems coordinated by a shared state controller, with scroll authority delegated from `SectionTransitionProvider`.

```
                                  [ SectionTransitionProvider ]
                                     (Sole Scroll Authority)
                                                │
                                     [ Sub-Section Interceptor ]
                                                │
                                    [ MethodStateController ]
                     (State: activeStep [0..3], direction [1|-1], tokenLock)
                                                │
                    ┌───────────────────────────┼───────────────────────────┐
                    ▼                           ▼                           ▼
        [ MethodMediaSystem ]         [ MethodProgressSpine ]    [ MethodInformationSystem ]
        - Left ~45%                   - Center ~8%               - Right ~42%
        - Custom charcoal artifacts   - Vertical progress track  - Typographic step reveal
        - Directional compression     - Vermilion #C93B32 travel - Staggered lines
        - cubic-bezier(0.65,0,0.35,1) - cubic-bezier(0.22,1,0.36) - cubic-bezier(0.76,0,0.24)
        - 600–800ms                   - 150–300ms                - 300–500ms
                    │                           │                           │
                    └───────────────────────────┴───────────────────────────┘
                                                │
                        Rendered on Open Charcoal Spatial Field
                               (ZERO Shared Card / Box / Border)
```

### Module Boundaries
1. `content/methodData.ts`: Pure data contracts for 4 states (`01 UNDERSTAND`, `02 SHAPE`, `03 CREATE`, `04 SYSTEMIZE`).
2. `components/sections/method/MethodMediaSystem.tsx`: Decoupled media system rendering videos or high-craft placeholders.
3. `components/sections/method/MethodProgressSpine.tsx`: Decoupled vertical spine with vermilion active indicator and step markers.
4. `components/sections/method/MethodInformationSystem.tsx`: Decoupled typography engine with staggered entry animations.
5. `components/sections/method/MethodStateController.ts` / hooks: State machine, momentum drain buffer, generation token locking.
6. `components/sections/method/MethodSection.tsx`: Composition container placing the 3 systems in an open spatial field.
7. `components/transitions/SectionTransitionProvider.tsx`: Single scroll authority with sub-section intent consumption.
8. `components/sections/HomeClient.tsx` & `app/method/page.tsx`: Section 04 mount points.

## Feature Inventory

| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Editorial Content Schema (`methodData.ts`) | 4 sequential states (`01 UNDERSTAND`, `02 SHAPE`, `03 CREATE`, `04 SYSTEMIZE`) with title, subtitle, narrative explanation, key deliverable bullets, and media source configuration | M2 | R2 |
| 2 | High-Craft Media System (`MethodMediaSystem.tsx`) | 16:9 / 4:3 dark charcoal interactive placeholder artifacts with crosshairs, step stamps, grid textures, playback lifecycle management, and transparent video replacement | M2 | R1, R2 |
| 3 | Vertical Progress Spine (`MethodProgressSpine.tsx`) | Independent vertical rail with vermilion `#C93B32` indicator, step numerals, interactive click targets, and rapid spatial travel | M2 | R1, R4 |
| 4 | Typographic Information System (`MethodInformationSystem.tsx`) | Independent staggered vertical text reveal with distinct easing curve, step headers, philosophical narrative, and deliverable highlights | M2 | R1, R4 |
| 5 | Shared State Controller & Gesture Locking | Central state coordinator tracking `activeStep`, `direction`, `transitionGeneration` token check, and 120ms momentum drain buffer | M2 | R3, R4 |
| 6 | Scroll Authority & Boundary Handoff | Integration with `SectionTransitionProvider` to consume committed wheel/touch/key gestures internally before delegating boundary exits (01 UP -> 03 FOR, 04 DOWN -> 05 POSITION) | M2 | R3 |
| 7 | Motion Curves & Directional Reversibility | Separate animation timing/easing per system: Media (600-800ms), Info (300-500ms), Spine (150-300ms) with clean upward reverse motion | M2 | R4 |
| 8 | Accessibility & Responsive Layout | `prefers-reduced-motion` static transitions, `aria-current="step"`, keyboard arrows navigation, and mobile vertical stack | M2 | R5 |
| 9 | Mount Point Integration | Replace legacy `FourRInteractiveObject` in `HomeClient.tsx` (`HorizontalTrack`) and `app/method/page.tsx` without regressing locked sections | M2 | R1, R5 |
| 10 | Comprehensive Test Suite | Unit and integration test suite validating data contracts, state transitions, boundary handoffs, decoupled rendering, and build health | M1 | AC |

## Milestones

| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| 1 | M1: Test Suite & Verification Infra | Write comprehensive tests (`scripts/test-method.mjs`, `scripts/test-method.ts`, `TEST_INFRA.md`) covering data schema, tri-system component separation, state transitions, and boundary rules | None | DONE |
| 2 | M2: Data & Tri-System Implementation | Implement `content/methodData.ts`, `components/sections/method/*`, integrate with `SectionTransitionProvider.tsx`, and mount in `HomeClient.tsx` & `app/method/page.tsx` | M1 | DONE |
| 3 | M3: Review & Quality Verification | Review code quality, build/typecheck validation, visual decoupling enforcement, and non-regression of locked sections | M2 | DONE |
| 4 | M4: Adversarial Testing & Gate Verification | Challenger adversarial tests for momentum bursts, boundary edge cases, reduced motion, and final gate pass | M3 | DONE |

## Interface Contracts

### `content/methodData.ts` ↔ `components/sections/method/`
```typescript
export interface MethodStep {
  id: string;
  num: string; // '01', '02', '03', '04'
  title: string; // 'UNDERSTAND', 'SHAPE', 'CREATE', 'SYSTEMIZE'
  subtitle: string; // "Get clear on the idea before creating."
  explanation: string; // Full philosophical/practical explanation
  deliverables?: string[]; // Bulleted supporting outcomes
  media: {
    type: 'video' | 'placeholder';
    src?: string; // '/media/method/01-understand.mp4'
    poster?: string;
    aspectRatio?: string;
    accentWord?: string;
  };
}

export const METHOD_STEPS: MethodStep[];
```

### `MethodStateController` ↔ `SectionTransitionProvider`
```typescript
export interface SubSectionInterceptor {
  sectionId: 'method';
  canConsumeIntent: (direction: 'next' | 'prev') => boolean;
  handleIntent: (direction: 'next' | 'prev') => Promise<void>;
  getCurrentStepIndex: () => number;
  getTotalSteps: () => number;
}
```

## Code Layout
- `content/methodData.ts` — 4-state editorial data and metadata
- `components/sections/method/types.ts` — Shared TypeScript types
- `components/sections/method/MethodStateController.ts` / Hook — State machine and locks
- `components/sections/method/MethodMediaSystem.tsx` — Left media system (~45%)
- `components/sections/method/MethodProgressSpine.tsx` — Center progress spine (~8%)
- `components/sections/method/MethodInformationSystem.tsx` — Right information system (~42%)
- `components/sections/method/MethodSection.tsx` — Section 04 root assembly
- `components/transitions/SectionTransitionProvider.tsx` — Sub-section interceptor registry
- `components/sections/HomeClient.tsx` — Section 04 mount point inside `HorizontalTrack`
- `app/method/page.tsx` — Dedicated route mount point

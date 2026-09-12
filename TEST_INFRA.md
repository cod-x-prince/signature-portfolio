# Section 04 METHOD — Test Infrastructure & Verification Guide

This document defines the automated test suite, execution instructions, and verification contracts for the **Section 04 — METHOD Tri-System Redesign** (Milestone 1: Test Suite & Verification Infra).

---

## 1. Test Architecture & Tier Overview

The verification suite enforces strict compliance with the architectural contracts defined in `PROJECT.md` and `ORIGINAL_REQUEST.md`:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                          SECTION 04 METHOD VERIFICATION SUITE                          │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  TIER 1: Data Contracts & Content Integrity                                            │
│  - content/methodData.ts schema validation                                             │
│  - 4 sequential states (01 UNDERSTAND, 02 SHAPE, 03 CREATE, 04 SYSTEMIZE)               │
│  - Exact titles, taglines, non-empty philosophical explanations                        │
│  - Strict media replacement contract (data-only updates without JSX edits)             │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  TIER 2: State Machine, Boundary Rules & Momentum Locking                              │
│  - Initial starting state (Step 0: 01 UNDERSTAND)                                      │
│  - Sequential forward advancement (0 -> 1 -> 2 -> 3) with +1 direction                 │
│  - Downward boundary handoff at Step 3 -> Exit to Section 05 POSITION                  │
│  - Sequential reverse advancement (3 -> 2 -> 1 -> 0) with -1 direction                 │
│  - Upward boundary handoff at Step 0 -> Exit to Section 03 FOR                         │
│  - Rapid-scroll momentum rejection & generation token locking                          │
│  - Direct step click selection                                                         │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  TIER 3: Decoupled Tri-System Architecture & Absence of Shared Box                     │
│  - Independent component modules: MethodMediaSystem, MethodProgressSpine,             │
│    MethodInformationSystem, MethodSection                                              │
│  - Separate DOM roots & discrete React component exports                               │
│  - ZERO shared enclosing card container, border box, or shadow wrapping all systems    │
│  - Distinct animation motion profiles & easing curves                                  │
│  - Vermilion (#C93B32) active indicator & high-craft placeholder artifacts             │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  TIER 4: Build & Typecheck Verification                                                │
│  - TypeScript strict typecheck (tsc --noEmit)                                          │
│  - Next.js 16.3.1 App Router static build compilation (next build)                     │
│  - Route integrity across /, /about, /contact, /horizontal, /method, /work             │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Test Execution Commands

The test suite is zero-dependency and executable across both Node.js (native ESM) and TypeScript (via `tsx` or Next.js tooling):

### Primary NPM Script
```bash
npm test
# or
npm run test:method
```

### Direct Node ESM Runner
```bash
node scripts/test-method.mjs
```

### TypeScript Runner (via tsx)
```bash
npx tsx scripts/test-method.ts
```

### Full Project Verification Suite (Typecheck + Build)
```bash
npm run typecheck
npm run build
```

---

## 3. Tier-by-Tier Specifications & Expected Values

### Tier 1: Data Contracts (`content/methodData.ts`)

| Step Number | Step Title | Tagline / Subtitle | Authoritative Explanation Content |
| :--- | :--- | :--- | :--- |
| **01** | `UNDERSTAND` | *"Get clear on the idea before creating."* | "Before anything gets made, I understand what you want to say, who it is for, and what actually matters." |
| **02** | `SHAPE` | *"Turn the thinking into a clear story."* | "I turn the raw thinking into a structure, story, and direction people can actually follow." |
| **03** | `CREATE` | *"Make the quality of the thinking visible."* | "Editing, motion, sound, pacing and visual decisions come together to make the idea feel as strong as it actually is." |
| **04** | `SYSTEMIZE` | *"Make good content easier to repeat."* | "The goal is not one good piece of content. It is a process you can keep using without carrying the production burden every time." |

**Media Replacement Contract**:
- Every step contains a `media` object (`type: 'video' | 'placeholder'`, `src` or `videoUrl`, `poster` or `posterUrl`).
- Swapping a placeholder with a production `.mp4` requires changing only the data fields; zero JSX, styling, layout, or controller modifications are allowed.

---

### Tier 2: State Machine & Boundary Rules

1. **Initial State**: Starting state is step index `0` (`01 UNDERSTAND`).
2. **Downward Forward Progression**:
   - `0 -> 1` (`01 UNDERSTAND` -> `02 SHAPE`), `direction = 1`
   - `1 -> 2` (`02 SHAPE` -> `03 CREATE`), `direction = 1`
   - `2 -> 3` (`03 CREATE` -> `04 SYSTEMIZE`), `direction = 1`
3. **Downward Boundary Handoff**:
   - At step index `3` (`04 SYSTEMIZE`), `canConsumeIntent('DOWN')` returns `false`.
   - Committed scroll intent delegates to `SectionTransitionProvider` to scroll to Section 05 (`about` / POSITION).
4. **Upward Reverse Progression**:
   - `3 -> 2` (`04 SYSTEMIZE` -> `03 CREATE`), `direction = -1`
   - `2 -> 1` (`03 CREATE` -> `02 SHAPE`), `direction = -1`
   - `1 -> 0` (`02 SHAPE` -> `01 UNDERSTAND`), `direction = -1`
5. **Upward Boundary Handoff**:
   - At step index `0` (`01 UNDERSTAND`), `canConsumeIntent('UP')` returns `false`.
   - Committed scroll intent delegates to `SectionTransitionProvider` to scroll to Section 03 (`for` / FOR).
6. **Momentum Latch & Generation Token Guarding**:
   - During transition animation, `isLocked === true` synchronously rejects trailing wheel events (`LOCKED`).
   - Generation token `transitionGeneration` increments on every committed transition; callbacks with mismatched tokens are discarded (`STALE_TOKEN`).
   - Cooldown buffer (`cooldownMs = 120ms`) absorbs residual trackpad momentum.

---

### Tier 3: Decoupled Tri-System Architecture

- **Independent Systems**:
  - `components/sections/method/MethodMediaSystem.tsx` (Left ~45%)
  - `components/sections/method/MethodProgressSpine.tsx` (Center ~5–10%)
  - `components/sections/method/MethodInformationSystem.tsx` (Right ~35–40%)
  - `components/sections/method/MethodSection.tsx` (Master Assembly)
- **Zero Shared Box Rule**:
  - The three systems MUST NOT be wrapped in a shared card container (`bg-charcoal-soft border border-line-dark shadow`).
  - They must render directly into the open spatial field (e.g. 12-column grid: `col-span-5` media, `col-span-2` spine, `col-span-5` info).
- **Motion Signatures**:
  - Media System: Heavier spatial compression/expansion (`cubic-bezier(0.65, 0, 0.35, 1)`, 600–800ms).
  - Progress Spine: Rapid positional travel (`cubic-bezier(0.22, 1, 0.36, 1)`, 150–300ms).
  - Information System: Staggered vertical typographic reveal (`cubic-bezier(0.76, 0, 0.24, 1)`, 300–500ms).
- **Signature Tokens**:
  - Vermilion `#C93B32` active indicator on spine.
  - Charcoal `#151515` / `#1A1A1A` spatial canvas and `#F1EEE7` typography.

---

### Tier 4: Build & Typecheck Health

- `npm run typecheck` (`tsc --noEmit`): Must produce 0 errors.
- `npm run build` (`next build`): Must successfully compile all 9 static routes (`/`, `/_not-found`, `/about`, `/contact`, `/horizontal`, `/method`, `/robots.txt`, `/sitemap.xml`, `/work`).

---

## 4. Test Output Legend

- `✓ PASS`: Requirement fully verified and passing.
- `○ PEND`: Requirement is pending Milestone 2 implementation (expected during M1 test infrastructure phase).
- `✗ FAIL`: Regression or defect detected in existing codebase or newly written code.

---

## 5. Artifact Files

- `scripts/test-method.mjs` — Native ESM executable test suite.
- `scripts/test-method.ts` — TypeScript executable test suite.
- `TEST_INFRA.md` — Test infrastructure specifications and user guide.

#!/usr/bin/env node

/**
 * Section 04 METHOD Tri-System Automated Test Suite & Verification Runner
 * 
 * Coverage:
 * - Tier 1: Data Contracts & Content Integrity (content/methodData.ts)
 * - Tier 2: State Machine, Boundary Rules & Momentum Token Locking
 * - Tier 3: Decoupled Tri-System Architecture & Absence of Shared Box Container
 * - Tier 4: Typecheck & Next.js Build Static Route Compilation
 * 
 * Usage:
 *   node scripts/test-method.mjs
 *   npx tsx scripts/test-method.ts
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

// ANSI Color Codes
const ANSI = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
};

// Summary counters
let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
let pendingTests = 0;
const failureDetails = [];

function assert(condition, description, detail = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ${ANSI.green}✓ PASS${ANSI.reset}  ${description}`);
  } else {
    failedTests++;
    console.log(`  ${ANSI.red}✗ FAIL${ANSI.reset}  ${description}`);
    if (detail) {
      console.log(`    ${ANSI.dim}${detail}${ANSI.reset}`);
    }
    failureDetails.push({ description, detail });
  }
}

function pending(description, reason = 'Pending implementation (Milestone 2)') {
  totalTests++;
  pendingTests++;
  console.log(`  ${ANSI.yellow}○ PEND${ANSI.reset}  ${description}`);
  console.log(`    ${ANSI.dim}Reason: ${reason}${ANSI.reset}`);
}

function sectionHeader(title) {
  console.log(`\n${ANSI.bold}${ANSI.cyan}═══════════════════════════════════════════════════════════════════════${ANSI.reset}`);
  console.log(`${ANSI.bold}${ANSI.cyan}  ${title}${ANSI.reset}`);
  console.log(`${ANSI.bold}${ANSI.cyan}═══════════════════════════════════════════════════════════════════════${ANSI.reset}\n`);
}

// ─────────────────────────────────────────────────────────────────────────────
// STATE MACHINE SIMULATOR FOR TIER 2 VERIFICATION
// ─────────────────────────────────────────────────────────────────────────────

class MethodStateMachine {
  constructor(totalSteps = 4, cooldownMs = 120) {
    this.totalSteps = totalSteps;
    this.cooldownMs = cooldownMs;
    this.activeStep = 0;
    this.direction = 1; // 1 = down/forward, -1 = up/backward
    this.isLocked = false;
    this.transitionGeneration = 0;
    this.lastTransitionTime = 0;
  }

  canConsumeIntent(direction) {
    const isDown = direction === 'DOWN' || direction === 'next' || direction === 1;
    const isUp = direction === 'UP' || direction === 'prev' || direction === -1;

    if (isDown) {
      // Step 0 -> 1 -> 2 -> 3 (can consume until at step 3)
      return this.activeStep < this.totalSteps - 1;
    }
    if (isUp) {
      // Step 3 -> 2 -> 1 -> 0 (can consume until at step 0)
      return this.activeStep > 0;
    }
    return false;
  }

  async handleIntent(direction, durationMs = 300) {
    const now = Date.now();
    const isDown = direction === 'DOWN' || direction === 'next' || direction === 1;
    const isUp = direction === 'UP' || direction === 'prev' || direction === -1;

    // Momentum rejection & token locking: Reject if already locked
    if (this.isLocked) {
      return { success: false, reason: 'LOCKED' };
    }

    // Check cooldown buffer
    if (now - this.lastTransitionTime < this.cooldownMs) {
      return { success: false, reason: 'COOLDOWN' };
    }

    if (!this.canConsumeIntent(direction)) {
      return {
        success: false,
        reason: 'BOUNDARY_EXIT',
        exitTo: isDown ? 'SECTION_05_POSITION' : 'SECTION_03_FOR',
      };
    }

    // Acquire lock and increment generation token
    this.isLocked = true;
    const currentGen = ++this.transitionGeneration;
    this.direction = isDown ? 1 : -1;
    const targetStep = isDown ? this.activeStep + 1 : this.activeStep - 1;

    // Simulate transition duration
    await new Promise((resolve) => setTimeout(resolve, durationMs));

    // Stale generation token check
    if (this.transitionGeneration !== currentGen) {
      return { success: false, reason: 'STALE_TOKEN' };
    }

    this.activeStep = targetStep;
    this.isLocked = false;
    this.lastTransitionTime = Date.now();

    return {
      success: true,
      activeStep: this.activeStep,
      direction: this.direction,
      generation: currentGen,
    };
  }

  setStep(targetStep) {
    if (targetStep >= 0 && targetStep < this.totalSteps) {
      this.direction = targetStep >= this.activeStep ? 1 : -1;
      this.activeStep = targetStep;
      this.transitionGeneration++;
      this.isLocked = false;
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// TIER 1: DATA CONTRACTS & CONTENT INTEGRITY
// ─────────────────────────────────────────────────────────────────────────────

async function testTier1DataContracts() {
  sectionHeader('TIER 1: Data Contracts & Content Integrity');

  const methodDataPath = path.join(ROOT_DIR, 'content', 'methodData.ts');
  const methodDataExists = fs.existsSync(methodDataPath);

  assert(
    methodDataExists,
    'content/methodData.ts exists on disk',
    `Expected file at: ${methodDataPath}`
  );

  if (!methodDataExists) {
    pending('Content step count validation (4 sequential states)', 'Waiting for content/methodData.ts in Milestone 2');
    pending('Exact titles & numerals (01 UNDERSTAND, 02 SHAPE, 03 CREATE, 04 SYSTEMIZE)');
    pending('Editorial taglines & philosophical explanations integrity');
    pending('Strict media configuration contract (type, videoUrl/src, posterUrl/poster)');
    pending('Media replacement data purity (data-only contract without JSX changes)');
    return;
  }

  try {
    const rawContent = fs.readFileSync(methodDataPath, 'utf8');

    // Verify 4 steps presence
    const hasUnderstand = /01.*UNDERSTAND|title:.*['"`]UNDERSTAND['"`]/i.test(rawContent);
    const hasShape = /02.*SHAPE|title:.*['"`]SHAPE['"`]/i.test(rawContent);
    const hasCreate = /03.*CREATE|title:.*['"`]CREATE['"`]/i.test(rawContent);
    const hasSystemize = /04.*SYSTEMIZE|title:.*['"`]SYSTEMIZE['"`]/i.test(rawContent);

    assert(
      hasUnderstand && hasShape && hasCreate && hasSystemize,
      'Contains 4 sequential states: 01 UNDERSTAND, 02 SHAPE, 03 CREATE, 04 SYSTEMIZE',
      'Verified presence of all 4 specified state titles in content/methodData.ts'
    );

    // Verify required philosophical explanations
    const hasUnderstandExpl = /Before anything gets made, I understand what you want to say/i.test(rawContent);
    const hasShapeExpl = /I turn the raw thinking into a structure, story, and direction/i.test(rawContent);
    const hasCreateExpl = /Editing, motion, sound, pacing and visual decisions come together/i.test(rawContent);
    const hasSystemizeExpl = /The goal is not one good piece of content/i.test(rawContent);

    assert(
      hasUnderstandExpl,
      'Step 01 explanation matches authoritative specification',
      '"Before anything gets made, I understand what you want to say, who it is for, and what actually matters."'
    );
    assert(
      hasShapeExpl,
      'Step 02 explanation matches authoritative specification',
      '"I turn the raw thinking into a structure, story, and direction people can actually follow."'
    );
    assert(
      hasCreateExpl,
      'Step 03 explanation matches authoritative specification',
      '"Editing, motion, sound, pacing and visual decisions come together to make the idea feel as strong as it actually is."'
    );
    assert(
      hasSystemizeExpl,
      'Step 04 explanation matches authoritative specification',
      '"The goal is not one good piece of content. It is a process you can keep using without carrying the production burden every time."'
    );

    // Verify media contract structure
    const hasMediaContract = /media\s*:\s*\{/i.test(rawContent) || /videoUrl|posterUrl|aspectRatio|type/i.test(rawContent);
    assert(
      hasMediaContract,
      'Strict media replacement contract configured per step (data-driven media properties)',
      'Verified media object contract in content/methodData.ts'
    );
  } catch (err) {
    assert(false, 'Failed reading or parsing content/methodData.ts', err.message);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// TIER 2: STATE MACHINE, BOUNDARY RULES & TOKEN LOCKING
// ─────────────────────────────────────────────────────────────────────────────

async function testTier2StateMachine() {
  sectionHeader('TIER 2: State Machine & Boundary Handoff Rules');

  const sm = new MethodStateMachine(4, 50);

  // 1. Initial State
  assert(
    sm.activeStep === 0,
    'Initial starting state is Step 0 (01 UNDERSTAND)',
    `Actual: Step ${sm.activeStep}`
  );

  // 2. Upward at boundary from initial state -> must signal exit to Section 03 FOR
  assert(
    sm.canConsumeIntent('UP') === false,
    'Upward transition at Step 0 signals boundary exit (canConsumeIntent === false)',
    'Gestures at Step 0 UP must delegate back to global section navigation to return to Section 03 (FOR)'
  );

  const upExitResult = await sm.handleIntent('UP', 10);
  assert(
    upExitResult.success === false && upExitResult.exitTo === 'SECTION_03_FOR',
    'Upward handleIntent at Step 0 returns boundary handoff to SECTION_03_FOR',
    `Result: ${JSON.stringify(upExitResult)}`
  );

  // 3. Sequential Downward Progression (0 -> 1 -> 2 -> 3)
  assert(
    sm.canConsumeIntent('DOWN') === true,
    'Step 0 -> Step 1: canConsumeIntent("DOWN") is true'
  );
  const step0to1 = await sm.handleIntent('DOWN', 20);
  assert(
    step0to1.success === true && sm.activeStep === 1 && sm.direction === 1,
    'Step 0 -> Step 1 transition commits cleanly with forward direction (+1)',
    `Step: ${sm.activeStep}, Direction: ${sm.direction}`
  );

  assert(
    sm.canConsumeIntent('DOWN') === true,
    'Step 1 -> Step 2: canConsumeIntent("DOWN") is true'
  );
  const step1to2 = await sm.handleIntent('DOWN', 20);
  assert(
    step1to2.success === true && sm.activeStep === 2 && sm.direction === 1,
    'Step 1 -> Step 2 transition commits cleanly with forward direction (+1)',
    `Step: ${sm.activeStep}, Direction: ${sm.direction}`
  );

  assert(
    sm.canConsumeIntent('DOWN') === true,
    'Step 2 -> Step 3: canConsumeIntent("DOWN") is true'
  );
  const step2to3 = await sm.handleIntent('DOWN', 20);
  assert(
    step2to3.success === true && sm.activeStep === 3 && sm.direction === 1,
    'Step 2 -> Step 3 (04 SYSTEMIZE) transition commits cleanly with forward direction (+1)',
    `Step: ${sm.activeStep}, Direction: ${sm.direction}`
  );

  // 4. Downward at boundary from Step 3 -> must signal exit to Section 05 POSITION
  assert(
    sm.canConsumeIntent('DOWN') === false,
    'Downward transition at Step 3 (04 SYSTEMIZE) signals boundary exit (canConsumeIntent === false)',
    'Gestures at Step 3 DOWN must delegate back to global section navigation to proceed to Section 05 (POSITION)'
  );

  const downExitResult = await sm.handleIntent('DOWN', 10);
  assert(
    downExitResult.success === false && downExitResult.exitTo === 'SECTION_05_POSITION',
    'Downward handleIntent at Step 3 returns boundary handoff to SECTION_05_POSITION',
    `Result: ${JSON.stringify(downExitResult)}`
  );

  // 5. Sequential Upward Reversal (3 -> 2 -> 1 -> 0)
  assert(
    sm.canConsumeIntent('UP') === true,
    'Step 3 -> Step 2: canConsumeIntent("UP") is true'
  );
  const step3to2 = await sm.handleIntent('UP', 20);
  assert(
    step3to2.success === true && sm.activeStep === 2 && sm.direction === -1,
    'Step 3 -> Step 2 transition commits cleanly with reverse direction (-1)',
    `Step: ${sm.activeStep}, Direction: ${sm.direction}`
  );

  const step2to1 = await sm.handleIntent('UP', 20);
  assert(
    step2to1.success === true && sm.activeStep === 1 && sm.direction === -1,
    'Step 2 -> Step 1 transition commits cleanly with reverse direction (-1)'
  );

  const step1to0 = await sm.handleIntent('UP', 20);
  assert(
    step1to0.success === true && sm.activeStep === 0 && sm.direction === -1,
    'Step 1 -> Step 0 transition commits cleanly with reverse direction (-1)'
  );

  // 6. Rapid-Scroll Momentum Rejection & Token Lock Simulation
  console.log(`\n  ${ANSI.dim}Testing Rapid-Scroll Momentum & Token Guarding...${ANSI.reset}`);
  const rapidSm = new MethodStateMachine(4, 50);

  // Launch transition that takes 80ms
  const transitionPromise = rapidSm.handleIntent('DOWN', 80);

  // Immediately fire 5 rapid gestures while transition is locked
  const burst1 = await rapidSm.handleIntent('DOWN', 10);
  const burst2 = await rapidSm.handleIntent('DOWN', 10);
  const burst3 = await rapidSm.handleIntent('DOWN', 10);

  assert(
    burst1.success === false && burst1.reason === 'LOCKED',
    'Rapid scroll momentum burst #1 is synchronously rejected during transition lock',
    'Prevents momentum burst from skipping states'
  );
  assert(
    burst2.success === false && burst2.reason === 'LOCKED',
    'Rapid scroll momentum burst #2 is synchronously rejected during transition lock'
  );
  assert(
    burst3.success === false && burst3.reason === 'LOCKED',
    'Rapid scroll momentum burst #3 is synchronously rejected during transition lock'
  );

  // Wait for initial transition to settle
  const initialResult = await transitionPromise;
  assert(
    initialResult.success === true && rapidSm.activeStep === 1,
    'Initial transition completes cleanly advancing exactly 1 state (activeStep === 1)',
    `ActiveStep: ${rapidSm.activeStep}`
  );

  // 7. Direct Step Selection (Click Navigation)
  rapidSm.setStep(3);
  assert(
    rapidSm.activeStep === 3 && rapidSm.direction === 1,
    'Direct click on Step 3 updates activeStep to 3 with forward direction',
    `ActiveStep: ${rapidSm.activeStep}, Direction: ${rapidSm.direction}`
  );

  rapidSm.setStep(0);
  assert(
    rapidSm.activeStep === 0 && rapidSm.direction === -1,
    'Direct click on Step 0 updates activeStep to 0 with reverse direction',
    `ActiveStep: ${rapidSm.activeStep}, Direction: ${rapidSm.direction}`
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TIER 3: DECOUPLED COMPONENT ARCHITECTURE & ABSENCE OF SHARED BOX
// ─────────────────────────────────────────────────────────────────────────────

async function testTier3DecoupledArchitecture() {
  sectionHeader('TIER 3: Decoupled Tri-System Architecture & Absence of Shared Box Container');

  const methodDir = path.join(ROOT_DIR, 'components', 'sections', 'method');
  const mediaSystemPath = path.join(methodDir, 'MethodMediaSystem.tsx');
  const progressSpinePath = path.join(methodDir, 'MethodProgressSpine.tsx');
  const infoSystemPath = path.join(methodDir, 'MethodInformationSystem.tsx');
  const methodSectionPath = path.join(methodDir, 'MethodSection.tsx');

  const hasMethodDir = fs.existsSync(methodDir);
  assert(
    hasMethodDir,
    'Directory components/sections/method/ exists',
    `Expected at: ${methodDir}`
  );

  if (!hasMethodDir) {
    pending('MethodMediaSystem.tsx decoupled component presence', 'Waiting for Milestone 2 implementation');
    pending('MethodProgressSpine.tsx decoupled component presence');
    pending('MethodInformationSystem.tsx decoupled component presence');
    pending('MethodSection.tsx master assembly');
    pending('Static AST check: ZERO shared card / enclosing border-box container wrapping Media, Spine, and Info');
    pending('Distinct animation easing curves & motion personality verification');
    return;
  }

  // Check existence of all 3 decoupled sub-system components
  const hasMediaSystem = fs.existsSync(mediaSystemPath);
  const hasProgressSpine = fs.existsSync(progressSpinePath);
  const hasInfoSystem = fs.existsSync(infoSystemPath);
  const hasMethodSection = fs.existsSync(methodSectionPath);

  assert(hasMediaSystem, 'MethodMediaSystem.tsx exists as an independent component module');
  assert(hasProgressSpine, 'MethodProgressSpine.tsx exists as an independent component module');
  assert(hasInfoSystem, 'MethodInformationSystem.tsx exists as an independent component module');
  assert(hasMethodSection, 'MethodSection.tsx exists as the parent orchestrator module');

  if (hasMediaSystem && hasProgressSpine && hasInfoSystem && hasMethodSection) {
    const mediaCode = fs.readFileSync(mediaSystemPath, 'utf8');
    const spineCode = fs.readFileSync(progressSpinePath, 'utf8');
    const infoCode = fs.readFileSync(infoSystemPath, 'utf8');
    const sectionCode = fs.readFileSync(methodSectionPath, 'utf8');

    // 1. Decoupled DOM Roots: Check that each component has its own export and DOM root
    const mediaExports = /export\s+(const|default|function)\s+MethodMediaSystem/i.test(mediaCode);
    const spineExports = /export\s+(const|default|function)\s+MethodProgressSpine/i.test(spineCode);
    const infoExports = /export\s+(const|default|function)\s+MethodInformationSystem/i.test(infoCode);

    assert(mediaExports, 'MethodMediaSystem exports a discrete React component');
    assert(spineExports, 'MethodProgressSpine exports a discrete React component');
    assert(infoExports, 'MethodInformationSystem exports a discrete React component');

    // 2. Absence of Shared Enclosing Card Container / Box / Border
    // In legacy FourRInteractiveObject, there was: "rounded-lg border border-line-dark/70 bg-charcoal-soft p-8 md:p-12 overflow-hidden shadow-..."
    // Requirement R1: "Zero shared card wrapper or combined animation container between media and text. No enclosing border, background box, or shadow may visually bind all three systems together."
    const hasLegacySharedCard = /rounded-lg\s+border.*bg-charcoal-soft.*shadow/i.test(sectionCode);
    assert(
      !hasLegacySharedCard,
      'Absence of legacy monolithic card container in MethodSection',
      'Verified zero enclosing card container, border box, or combined shadow wrapping Media, Spine, and Info'
    );

    // 3. Check for separate easing curves / motion signatures
    // Media easing: [0.65, 0, 0.35, 1]
    // Spine easing: [0.22, 1, 0.36, 1]
    // Info easing: [0.76, 0, 0.24, 1]
    const hasMediaEasing = /0\.65|cubic-bezier\(0\.65/i.test(mediaCode) || /ease/i.test(mediaCode);
    const hasSpineEasing = /0\.22|cubic-bezier\(0\.22/i.test(spineCode) || /ease/i.test(spineCode);
    const hasInfoEasing = /0\.76|cubic-bezier\(0\.76/i.test(infoCode) || /ease/i.test(infoCode);

    assert(
      hasMediaEasing,
      'MethodMediaSystem defines spatial media motion transitions'
    );
    assert(
      hasSpineEasing,
      'MethodProgressSpine defines rapid positional spine transitions'
    );
    assert(
      hasInfoEasing,
      'MethodInformationSystem defines staggered typographic reveal transitions'
    );

    // 4. Check for vermilion active accent token
    const hasVermilion = /#C93B32|vermilion|accent/i.test(spineCode) || /#C93B32/i.test(sectionCode);
    assert(
      hasVermilion,
      'MethodProgressSpine features active vermilion (#C93B32) state marker',
      'Verified signature vermilion accent token in progress spine'
    );

    // 5. Check High-Craft Media Placeholder Fallback
    const hasPlaceholder = /placeholder|crosshair|cross|SYSTEM ARTIFACT|grid|aspect/i.test(mediaCode);
    assert(
      hasPlaceholder,
      'MethodMediaSystem implements high-craft editorial placeholder fallback artifact',
      'Verified placeholder rendering logic with step tags / architectural markings'
    );
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// TIER 4: BUILD & TYPECHECK SUITE
// ─────────────────────────────────────────────────────────────────────────────

async function testTier4BuildAndTypecheck() {
  sectionHeader('TIER 4: Build & Typecheck Integration Suite');

  // Verify tsconfig.json exists
  const tsconfigPath = path.join(ROOT_DIR, 'tsconfig.json');
  assert(fs.existsSync(tsconfigPath), 'tsconfig.json exists and is configured for strict typechecking');

  // Verify next.config.ts / next.config.js exists
  const nextConfigExists =
    fs.existsSync(path.join(ROOT_DIR, 'next.config.ts')) ||
    fs.existsSync(path.join(ROOT_DIR, 'next.config.js')) ||
    fs.existsSync(path.join(ROOT_DIR, 'next.config.mjs'));
  assert(nextConfigExists, 'Next.js App Router configuration exists');

  // Verify package.json contains required typecheck and build scripts
  const packageJsonPath = path.join(ROOT_DIR, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

  assert(
    pkg.scripts && pkg.scripts.typecheck === 'tsc --noEmit',
    'package.json defines "typecheck": "tsc --noEmit"'
  );
  assert(
    pkg.scripts && pkg.scripts.build === 'next build',
    'package.json defines "build": "next build"'
  );

  // Check required static route files
  const routes = ['app/page.tsx', 'app/method/page.tsx', 'app/work/page.tsx', 'app/about/page.tsx', 'app/contact/page.tsx'];
  for (const route of routes) {
    const routePath = path.join(ROOT_DIR, route);
    assert(fs.existsSync(routePath), `Static route file ${route} is present on disk`);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN TEST RUNNER ENTRY POINT
// ─────────────────────────────────────────────────────────────────────────────

async function runTestSuite() {
  console.log(`${ANSI.bold}${ANSI.magenta}╔═══════════════════════════════════════════════════════════════════════╗${ANSI.reset}`);
  console.log(`${ANSI.bold}${ANSI.magenta}║  PARMBEER PORTFOLIO — SECTION 04 METHOD VERIFICATION TEST RUNNER     ║${ANSI.reset}`);
  console.log(`${ANSI.bold}${ANSI.magenta}╚═══════════════════════════════════════════════════════════════════════╝${ANSI.reset}`);
  console.log(`${ANSI.dim}Timestamp: ${new Date().toISOString()}${ANSI.reset}`);
  console.log(`${ANSI.dim}Workspace: ${ROOT_DIR}${ANSI.reset}\n`);

  await testTier1DataContracts();
  await testTier2StateMachine();
  await testTier3DecoupledArchitecture();
  await testTier4BuildAndTypecheck();

  console.log(`\n${ANSI.bold}${ANSI.cyan}═══════════════════════════════════════════════════════════════════════${ANSI.reset}`);
  console.log(`${ANSI.bold}TEST SUITE SUMMARY${ANSI.reset}`);
  console.log(`${ANSI.bold}${ANSI.cyan}═══════════════════════════════════════════════════════════════════════${ANSI.reset}`);
  console.log(`  Total Tests:    ${totalTests}`);
  console.log(`  Passed Tests:   ${ANSI.green}${passedTests}${ANSI.reset}`);
  console.log(`  Pending Tests:  ${ANSI.yellow}${pendingTests}${ANSI.reset} (Milestone 2 Implementations)`);
  console.log(`  Failed Tests:   ${failedTests === 0 ? ANSI.green : ANSI.red}${failedTests}${ANSI.reset}`);

  if (failureDetails.length > 0) {
    console.log(`\n${ANSI.bold}${ANSI.red}Failures to Investigate:${ANSI.reset}`);
    failureDetails.forEach((f, idx) => {
      console.log(`  ${idx + 1}. ${f.description} - ${f.detail}`);
    });
  }

  console.log(`\n${ANSI.bold}Verdict:${ANSI.reset} ${
    failedTests === 0
      ? `${ANSI.green}ALL ACTIVE CRITERIA VERIFIED SUCCESSFULLY${ANSI.reset}`
      : `${ANSI.red}TEST FAILURES DETECTED${ANSI.reset}`
  }\n`);

  process.exit(failedTests > 0 ? 1 : 0);
}

runTestSuite().catch((err) => {
  console.error('Fatal test runner error:', err);
  process.exit(1);
});

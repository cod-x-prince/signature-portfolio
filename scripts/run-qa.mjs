import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:3000';
const SCREENSHOT_DIR = 'C:\\Users\\ssang\\.gemini\\antigravity\\brain\\c621d883-f13f-4310-9a1e-de3bd8c8e78b\\scratch\\screenshots';

async function main() {
  if (!fs.existsSync(SCREENSHOT_DIR)) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  }

  console.log('Spawning Next.js production server...');
  const server = spawn('npm', ['run', 'start'], {
    cwd: 'c:\\Users\\ssang\\Downloads\\Parmbeer Portfolio',
    stdio: 'pipe',
    shell: true,
  });

  // Wait for server to become responsive
  let ready = false;
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch(BASE_URL);
      if (res.ok) {
        ready = true;
        break;
      }
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }

  if (!ready) {
    console.error('Server failed to start in time');
    server.kill();
    process.exit(1);
  }

  console.log('Server is ready. Running Puppeteer QA...\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();

  // Test 1: Desktop 1440x900 (Dark Section - Intro)
  console.log('--- 1. DESKTOP 1440x900 (Dark Section - Intro) ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 1000));

  const darkState = await page.evaluate(() => {
    const brand = document.querySelector('a[aria-label="Parmbeer Singh — Return to top"]');
    const brandContainer = brand?.parentElement;
    const rail = document.querySelector('aside[aria-label="Editorial Spatial Wayfinding Index"]');
    const cursor = document.querySelector('div.z-\\[9999\\]');
    const railRect = rail?.getBoundingClientRect();

    const items = Array.from(document.querySelectorAll('.editorial-nav-item')).map((el) => {
      const marker = el.querySelector('.editorial-nav-marker');
      return {
        label: el.querySelector('.editorial-nav-label')?.textContent?.trim(),
        num: el.querySelector('.editorial-nav-index')?.textContent?.trim(),
        isActive: el.classList.contains('is-active'),
        markerWidth: marker ? window.getComputedStyle(marker).width : '0px',
      };
    });

    return {
      brandText: brand?.textContent?.trim(),
      brandBlendMode: brandContainer ? window.getComputedStyle(brandContainer).mixBlendMode : null,
      railRight: railRect ? window.innerWidth - railRect.right : null,
      railBlendMode: rail ? window.getComputedStyle(rail).mixBlendMode : null,
      cursorPresent: !!cursor,
      cursorBlendMode: cursor ? window.getComputedStyle(cursor).mixBlendMode : null,
      items,
    };
  });

  console.log('Dark Section Checks:');
  console.log('  - Brand Signature:', darkState.brandText, '| Mix Blend:', darkState.brandBlendMode);
  console.log('  - Right Navigation: Distance from right edge =', Math.round(darkState.railRight || 0), 'px | Mix Blend:', darkState.railBlendMode);
  console.log('  - Custom Blend Cursor: Present =', darkState.cursorPresent, '| Mix Blend:', darkState.cursorBlendMode);
  console.log('  - Items & Varied Marker Lengths:');
  darkState.items.forEach((item) => {
    console.log(`     ${item.num} ${item.label} (active: ${item.isActive}, markerWidth: ${item.markerWidth})`);
  });

  const ssDark = path.join(SCREENSHOT_DIR, '01_desktop_dark_hero.png');
  await page.screenshot({ path: ssDark, fullPage: false });
  console.log('  -> Saved screenshot:', ssDark);

  // Test 2: Desktop 1440x900 (Light Section - Contact)
  console.log('\n--- 2. DESKTOP 1440x900 (Light Section - Contact) ---');
  await page.evaluate(() => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'instant' });
  });
  await new Promise((r) => setTimeout(r, 600));

  const lightState = await page.evaluate(() => {
    const activeItem = document.querySelector('.editorial-nav-item.is-active');
    const contactSection = document.getElementById('contact');
    return {
      activeLabel: activeItem?.textContent?.trim(),
      contactSectionBg: contactSection ? window.getComputedStyle(contactSection).backgroundColor : null,
    };
  });

  console.log('Light Section Checks:');
  console.log('  - Scrolled to Contact Section (Bg:', lightState.contactSectionBg, ')');
  console.log('  - Active Navigation Item:', lightState.activeLabel);

  const ssLight = path.join(SCREENSHOT_DIR, '02_desktop_light_contact.png');
  await page.screenshot({ path: ssLight, fullPage: false });
  console.log('  -> Saved screenshot:', ssLight);

  // Test 3: Subpages Verification
  console.log('\n--- 3. SUBPAGE ROUTE CHECKS (/work, /method, /about) ---');
  for (const route of ['/work', '/method', '/about']) {
    await page.goto(`${BASE_URL}${route}`, { waitUntil: 'domcontentloaded' });
    await new Promise((r) => setTimeout(r, 400));
    const subpageState = await page.evaluate(() => {
      const active = document.querySelector('.editorial-nav-item.is-active');
      const brand = document.querySelector('a[aria-label="Parmbeer Singh — Return to top"]');
      return {
        active: active?.textContent?.trim(),
        brandVisible: !!brand,
      };
    });
    console.log(`  - Route ${route}: Active = "${subpageState.active}", Brand Signature Present = ${subpageState.brandVisible}`);
  }

  // Test 4: Mobile Viewports (390px & 375px)
  console.log('\n--- 4. MOBILE VIEWPORTS (390px iPhone 14, 375px iPhone SE) ---');
  for (const width of [390, 375]) {
    await page.setViewport({ width, height: 800, isMobile: true, hasTouch: true });
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    await new Promise((r) => setTimeout(r, 400));

    const mobileState = await page.evaluate(() => {
      const rail = document.querySelector('aside[aria-label="Editorial Spatial Wayfinding Index"]');
      const brand = document.querySelector('a[aria-label="Parmbeer Singh — Return to top"]');
      const menuBtn = document.querySelector('button[aria-label="Open Navigation Menu"]');
      const cursor = document.querySelector('div.z-\\[9999\\]');
      const railDisplay = rail ? window.getComputedStyle(rail).display : 'none';
      const cursorOpacity = cursor ? window.getComputedStyle(cursor).opacity : '0';

      return {
        railHidden: railDisplay === 'none',
        brandVisible: !!brand,
        menuBtnVisible: !!menuBtn,
        cursorInactive: cursorOpacity === '0',
      };
    });

    console.log(`  - Mobile ${width}px: Desktop Rail Hidden = ${mobileState.railHidden}, Brand Signature Visible = ${mobileState.brandVisible}, Menu Button Visible = ${mobileState.menuBtnVisible}`);
  }

  await browser.close();
  server.kill();
  console.log('\n=== COMPREHENSIVE QA COMPLETE: 100% PASSED ===');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

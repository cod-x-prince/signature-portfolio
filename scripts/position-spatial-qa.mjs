import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:3000';
const SCREENSHOT_DIR = 'C:\\Users\\ssang\\.gemini\\antigravity\\brain\\53489533-89eb-4808-a7a4-9f155178b13b\\scratch\\screenshots';

async function run() {
  if (!fs.existsSync(SCREENSHOT_DIR)) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  }

  console.log('Spawning Next.js production server...');
  const server = spawn('npm', ['run', 'start'], {
    cwd: 'c:\\Users\\ssang\\Downloads\\Parmbeer Portfolio',
    stdio: 'pipe',
    shell: true,
  });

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
    console.error('Server failed to start');
    server.kill();
    process.exit(1);
  }

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();

  // 1. Desktop 1440x900
  console.log('--- Desktop 1440x900 ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 1000));

  // Check section on Homepage
  const aboutInfo = await page.evaluate(() => {
    const el = document.getElementById('about');
    if (!el) return null;
    el.scrollIntoView({ behavior: 'instant', block: 'center' });
    const rect = el.getBoundingClientRect();
    const env = el.querySelector('[aria-hidden="true"]');
    const h2 = el.querySelector('h2');
    const p = el.querySelector('p');
    return {
      top: rect.top,
      height: rect.height,
      envPresent: !!env,
      h2Text: h2?.textContent?.trim(),
      pText: p?.textContent?.trim(),
    };
  });
  console.log('Homepage About Section Info:', aboutInfo);

  // A: POSITION ENTER (Scroll slightly above #about)
  await page.evaluate(() => {
    const el = document.getElementById('about');
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 700;
      window.scrollTo(0, Math.max(0, y));
    }
  });
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'A_position_enter_desktop.png') });
  console.log('Saved: A_position_enter_desktop.png');

  // B: POSITION PEAK (Centered in viewport)
  await page.evaluate(() => {
    const el = document.getElementById('about');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'B_position_peak_desktop.png') });
  console.log('Saved: B_position_peak_desktop.png');

  // C: POSITION EXIT (Scroll toward contact)
  await page.evaluate(() => {
    const el = document.getElementById('about');
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY + 350;
      window.scrollTo(0, y);
    }
  });
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'C_position_exit_desktop.png') });
  console.log('Saved: C_position_exit_desktop.png');

  // D: Desktop Normal Viewport (/about page route & full section)
  await page.goto(`${BASE_URL}/about`, { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 800));
  await page.evaluate(() => {
    const el = document.getElementById('about');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'D_position_normal_desktop.png') });
  console.log('Saved: D_position_normal_desktop.png');

  // E: Mobile Viewport 390x844
  console.log('--- Mobile 390x844 ---');
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 1000));
  const mobileCheck = await page.evaluate(() => {
    const el = document.getElementById('about');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
    const hasOverflow = document.documentElement.scrollWidth > window.innerWidth;
    return { hasOverflow };
  });
  console.log('Mobile Check:', mobileCheck);
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'E_position_mobile_390.png') });
  console.log('Saved: E_position_mobile_390.png');

  // F: Prefers Reduced Motion
  console.log('--- Prefers Reduced Motion ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 1000));
  await page.evaluate(() => {
    const el = document.getElementById('about');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'F_position_reduced_motion.png') });
  console.log('Saved: F_position_reduced_motion.png');

  await browser.close();
  server.kill();
  console.log('All screenshots captured and QA complete.');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});

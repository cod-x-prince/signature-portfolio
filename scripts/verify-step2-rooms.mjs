import puppeteer from 'puppeteer-core';
import { spawn } from 'child_process';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:3000';
const OUT_DIR = 'C:\\Users\\ssang\\.gemini\\antigravity\\brain\\53489533-89eb-4808-a7a4-9f155178b13b\\scratch\\screenshots';

async function main() {
  console.log('=== STARTING STEP 2 SECTION ADAPTATION VERIFICATION ===\n');

  // Start Next.js server
  const server = spawn('npx', ['next', 'start', '-p', '3000'], {
    cwd: 'c:\\Users\\ssang\\Downloads\\Parmbeer Portfolio',
    shell: true,
  });

  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch(BASE_URL);
      if (res.ok) break;
    } catch {
      await new Promise(r => setTimeout(r, 400));
    }
  }

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // Emulate reduced motion initially to bypass signature loader cleanly for instant page load
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });

  // Wait for signature loader / click if present
  try {
    const enterBtn = await page.$('button');
    if (enterBtn) {
      await enterBtn.click().catch(() => {});
    }
  } catch {}
  await new Promise(r => setTimeout(r, 2200));

  console.log('--- Measuring Desktop Runway & Section Offsets ---');
  const metrics = await page.evaluate(() => {
    const track = document.querySelector('section[aria-label="Editorial Horizontal Exhibition"]');
    const runway = track?.querySelector('.flex-row');
    const what = document.getElementById('work');
    const forSec = document.getElementById('for');
    const method = document.getElementById('method');
    const position = document.getElementById('about');

    const hero = document.getElementById('intro');
    const heroHeight = hero ? hero.offsetHeight : 0;
    const runwayWidth = runway ? runway.scrollWidth : 0;
    const viewportWidth = window.innerWidth;
    const travel = runwayWidth - viewportWidth;

    return {
      heroHeight,
      runwayWidth,
      travel,
      whatWidth: what?.offsetWidth,
      forWidth: forSec?.offsetWidth,
      methodWidth: method?.offsetWidth,
      positionWidth: position?.offsetWidth,
      whatLeft: what?.offsetLeft,
      forLeft: forSec?.offsetLeft,
      methodLeft: method?.offsetLeft,
      positionLeft: position?.offsetLeft,
    };
  });

  console.log('Metrics:', metrics);

  // Capture Screenshot of Room 1: WHAT
  console.log('\nCapturing 01_work_horizontal.png...');
  await page.evaluate((y) => window.scrollTo(0, y), metrics.heroHeight);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(OUT_DIR, '01_work_horizontal.png') });

  // Capture Screenshot of Room 2: FOR
  console.log('Capturing 02_for_horizontal.png...');
  await page.evaluate((y) => window.scrollTo(0, y), metrics.heroHeight + (metrics.forLeft || 1440));
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(OUT_DIR, '02_for_horizontal.png') });

  // Capture Screenshot of Room 3: METHOD (140vw)
  console.log('Capturing 03_method_horizontal.png...');
  await page.evaluate((y) => window.scrollTo(0, y), metrics.heroHeight + (metrics.methodLeft || 2880));
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(OUT_DIR, '03_method_horizontal.png') });

  // Capture Screenshot of Room 4: POSITION
  console.log('Capturing 04_position_horizontal.png...');
  await page.evaluate((y) => window.scrollTo(0, y), metrics.heroHeight + (metrics.positionLeft || 4896));
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(OUT_DIR, '04_position_horizontal.png') });

  // Mobile 390px Check
  console.log('\nCapturing 05_mobile_fallback_390.png...');
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));
  const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  console.log('Mobile Horizontal Overflow:', mobileOverflow);
  await page.screenshot({ path: path.join(OUT_DIR, '05_mobile_fallback_390.png') });

  await browser.close();
  server.kill();
  console.log('\n=== STEP 2 VERIFICATION COMPLETE ===');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});

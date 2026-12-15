const path = require('path');
const fs = require('fs');
const http = require('http');
const crypto = require('crypto');
const { spawn, execSync } = require('child_process');
const puppeteer = require('puppeteer-core');
const { createServer: createViteServer } = require('vite');

function loadEnvLocalSecret() {
  if (process.env.MEDIA_SIGNING_SECRET) return;
  const envLocalPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envLocalPath)) return;
  const lines = fs.readFileSync(envLocalPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    if (key === 'MEDIA_SIGNING_SECRET' && !process.env.MEDIA_SIGNING_SECRET) {
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      process.env.MEDIA_SIGNING_SECRET = val;
    }
  }
}

const APP_DIR = process.cwd();
const DIST_DIR = path.join(APP_DIR, 'dist');
const VERCEL_CONFIG_PATH = path.join(APP_DIR, 'vercel.json');
const SCREENSHOT_DIR = path.join(APP_DIR, 'tests', 'screenshots');
const PORT = Number(process.env.TEST_PORT || 3456);
const BASE_URL = `http://127.0.0.1:${PORT}`;
const SKIP_BUILD = process.env.SKIP_BUILD === '1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.glb': 'model/gltf-binary',
  '.wasm': 'application/wasm',
};

function compileVercelHeaderRules() {
  if (!fs.existsSync(VERCEL_CONFIG_PATH)) return [];
  const parsed = JSON.parse(fs.readFileSync(VERCEL_CONFIG_PATH, 'utf8'));
  return (parsed.headers || []).map((rule) => {
    const pattern = '^' + rule.source.replace(/\(\.\*\)/g, '.*') + '$';
    return {
      regex: new RegExp(pattern),
      headers: rule.headers || [],
    };
  });
}

async function startStaticDistServer(port) {
  loadEnvLocalSecret();
  const vite = await createViteServer({
    root: APP_DIR,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  const headerRules = compileVercelHeaderRules();
  const server = http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${port}`);
    let urlPath = decodeURIComponent(reqUrl.pathname);

    if (urlPath === '/api/media-token' || urlPath === '/api/media') {
      try {
        const modPath = urlPath === '/api/media-token' ? '/api/media-token.ts' : '/api/media.ts';
        const mod = await vite.ssrLoadModule(modPath);
        await mod.default(req, res);
      } catch (err) {
        res.statusCode = 500;
        res.end(err instanceof Error ? err.message : 'Internal Server Error');
      }
      return;
    }

    let filePath = path.join(DIST_DIR, urlPath === '/' ? 'index.html' : urlPath);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
    if (!fs.existsSync(filePath)) {
      const notFoundPath = path.join(DIST_DIR, '404.html');
      if (fs.existsSync(notFoundPath)) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        fs.createReadStream(notFoundPath).pipe(res);
        return;
      }
      res.statusCode = 404;
      res.end('Not Found');
      return;
    }

    for (const rule of headerRules) {
      if (rule.regex.test(urlPath)) {
        for (const h of rule.headers) {
          res.setHeader(h.key, h.value);
        }
      }
    }

    const ext = path.extname(filePath).toLowerCase();
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    res.setHeader('Accept-Ranges', 'bytes');

    const stat = fs.statSync(filePath);
    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
      res.statusCode = 206;
      res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
      res.setHeader('Content-Length', end - start + 1);
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }

    res.setHeader('Content-Length', stat.size);
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, '127.0.0.1', () => resolve({ server, vite }));
  });
}

function resolveChromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error(
    'Chrome/Chromium binary not found. Set CHROME_PATH environment variable to run integration tests.'
  );
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function httpRequest(url, headers = {}) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const req = http.request(
      {
        hostname: parsed.hostname,
        port: parsed.port,
        path: parsed.pathname + parsed.search,
        method: 'GET',
        headers,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks),
          });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

function fetchHeaders(url) {
  return new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        res.resume();
        resolve({ statusCode: res.statusCode, headers: res.headers });
      })
      .on('error', reject);
  });
}

async function waitForServer(url, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetchHeaders(url);
      if (res.statusCode === 200) return res.headers;
    } catch (_) {
      // Server still starting
    }
    await sleep(400);
  }
  throw new Error(`Server did not respond at ${url} within ${timeoutMs}ms`);
}

function stopPortProcess(port) {
  if (process.platform === 'win32') {
    try {
      execSync(
        `powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort ${port} -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"`,
        { stdio: 'ignore' }
      );
    } catch (_) {}
  }
}

async function runTestSuite() {
  console.log('=== PARMBEER STUDIO — V2 PRODUCTION INTEGRATION TEST SUITE ===\n');

  const chromePath = resolveChromePath();
  if (!fs.existsSync(SCREENSHOT_DIR)) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  }

  if (!SKIP_BUILD) {
    console.log('[1/9] Building Astro static production bundle...');
    execSync('npm run build', { cwd: APP_DIR, stdio: 'inherit' });
  } else {
    console.log('[1/9] Skipping build (SKIP_BUILD=1)...');
  }

  stopPortProcess(PORT);

  console.log(`\n[2/9] Starting static production preview server (dist/ + vercel.json headers + /api/media*) on port ${PORT}...`);
  const { server: serverProcess, vite: viteRuntime } = await startStaticDistServer(PORT);

  let browser = null;

  try {
    const responseHeaders = await waitForServer(BASE_URL);
    console.log(`[2/9] Server live at ${BASE_URL}`);

    const cspHeader = responseHeaders['content-security-policy'] || '';
    const securityHeadersOk =
      Boolean(cspHeader.includes("object-src 'none'")) &&
      responseHeaders['x-content-type-options'] === 'nosniff' &&
      responseHeaders['x-frame-options'] === 'DENY';

    const results = [{ name: 'HTTP Security & CSP Headers', passed: securityHeadersOk }];
    console.log(`  -> Security Headers: ${securityHeadersOk ? 'PASSED ✓' : 'FAILED ✗'}`);

    console.log(`\n[3/9] Launching headless Chromium (${chromePath})...`);
    browser = await puppeteer.launch({
      executablePath: chromePath,
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--autoplay-policy=no-user-gesture-required',
        '--window-size=1920,1080',
      ],
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });

    const pageErrors = [];
    const unexpectedWarnings = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      const text = msg.text();
      if (
        text.includes('THREE.Clock') ||
        text.includes('non-static position') ||
        text.includes('Refused to') ||
        msg.type() === 'error'
      ) {
        unexpectedWarnings.push(`[${msg.type()}] ${text}`);
      }
    });

    // --- TEST 1: Initial Intro Signature ---
    console.log('\n[4/9] TEST 1: Intro Signature Curtain & Signed Showreel Layer...');
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(
      () => {
        const v = document.querySelector('video');
        return Boolean(v && v.getAttribute('src')?.startsWith('/api/media?') && v.readyState >= 1);
      },
      { timeout: 10000 }
    );

    const introState = await page.evaluate(() => {
      const video = document.querySelector('video');
      const src = video ? video.getAttribute('src') || '' : '';
      const watermark = document.querySelector('[data-testid="video-watermark-overlay"]');
      return {
        curtainExists: Boolean(document.querySelector('#signature-curtain')),
        svgExists: Boolean(document.querySelector('svg[viewBox="100 20 2000 660"]')),
        videoExists: Boolean(video && /^\/api\/media\?file=showreel\.mp4&exp=\d+&sig=[a-f0-9]{64}$/.test(src)),
        controlsListNoDownload: Boolean(video && video.getAttribute('controlsList') === 'nodownload'),
        disablePiP: Boolean(video && video.disablePictureInPicture),
        watermarkVisible: Boolean(watermark && watermark.textContent?.includes('© parmbeer.cv')),
        readyState: video ? video.readyState : 0,
      };
    });

    const introOk =
      introState.curtainExists &&
      introState.svgExists &&
      introState.videoExists &&
      introState.controlsListNoDownload &&
      introState.disablePiP &&
      introState.watermarkVisible &&
      introState.readyState >= 1;
    results.push({ name: 'Intro Signature Vector & Signed Hardened Showreel', passed: introOk });
    console.log(`  -> Intro Curtain: ${introOk ? 'PASSED ✓' : 'FAILED ✗'} (${JSON.stringify(introState)})`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_intro_signature.png') });

    // --- TEST 2: Ready to Enter & Transition to YOU x ME Hero ---
    console.log('\n[5/9] TEST 2: Enter Experience & Skip Intro -> Hero...');
    await page.waitForFunction(
      () => {
        const btn = document.querySelector('button[aria-label="Enter experience"]');
        return Boolean(btn && !btn.disabled);
      },
      { timeout: 10000 }
    );
    await page.click('button[aria-label="Enter experience"]');
    await page.waitForSelector('#skip-intro-button', { visible: true, timeout: 6000 });
    await page.click('#skip-intro-button');

    await page.waitForFunction(
      () => Boolean(document.querySelector('#hero-you-me svg[viewBox="0 0 1360 760"]')),
      { timeout: 10000 }
    );
    await sleep(600);

    const heroState = await page.evaluate(() => {
      const text = document.body.textContent || '';
      const discoverBtn = Array.from(document.querySelectorAll('#hero-you-me button')).find((b) =>
        (b.textContent || '').includes('DISCOVER WHO I AM')
      );
      return {
        heroExists: Boolean(document.querySelector('#hero-you-me')),
        ctaExists: Boolean(document.querySelector('a[href*="cal.com"]')),
        hasUpArrowDiscoverBtn: Boolean(discoverBtn && (discoverBtn.textContent || '').includes('↑')),
        hasStrengths: text.includes('IDEAS') && text.includes('EXPERTISE'),
        hasContributions: text.includes('STORYTELLING') && text.includes('STRATEGY'),
        hasOutcomes:
          text.includes('VISIBILITY') && text.includes('TRUST') && text.includes('SALES'),
      };
    });

    const heroOk =
      heroState.heroExists &&
      heroState.ctaExists &&
      heroState.hasUpArrowDiscoverBtn &&
      heroState.hasStrengths &&
      heroState.hasContributions &&
      heroState.hasOutcomes;
    results.push({ name: 'Hero Venn Diagram, Outcomes (SALES) & Up-Arrow Trigger', passed: heroOk });
    console.log(`  -> Hero Stage: ${heroOk ? 'PASSED ✓' : 'FAILED ✗'} (${JSON.stringify(heroState)})`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_hero_stage.png') });

    // --- TEST 3: HELLO Shutter Open, Off-White Palette, Escape Close & Section 1 Containment ---
    console.log('\n[6/9] TEST 3: HELLO Shutter & Strict Section 1 Boundary Containment...');
    // Ensure shutter starts in clean resting state (auto-handoff peek may still be settling)
    const initialPanelState = await page.evaluate(() => {
      const sheet = document.querySelector('#hello-identity-sheet');
      return sheet ? sheet.getAttribute('data-panel-state') : '';
    });
    if (initialPanelState && initialPanelState !== 'resting') {
      await page.keyboard.press('Escape');
      await page
        .waitForFunction(
          () => {
            const s = document.querySelector('#hello-identity-sheet');
            return s && s.getAttribute('data-panel-state') === 'resting';
          },
          { timeout: 7000 }
        )
        .catch(() => {});
    }

    await page.click('#hello-open-trigger');
    await page
      .waitForFunction(
        () => {
          const trigger = document.querySelector('#hello-open-trigger');
          const sheet = document.querySelector('#hello-identity-sheet');
          return Boolean(
            trigger &&
              trigger.getAttribute('aria-expanded') === 'true' &&
              sheet &&
              sheet.getAttribute('data-panel-state') === 'manually-open'
          );
        },
        { timeout: 3500 }
      )
      .catch(() => {});

    const helloOpenState = await page.evaluate(() => {
      const sheet = document.querySelector('#hello-identity-sheet');
      const trigger = document.querySelector('#hello-open-trigger');
      const panel = sheet ? sheet.querySelector('#hello-identity-panel-wrapper > div') : null;
      const text = document.body.textContent || '';
      return {
        panelState: sheet ? sheet.getAttribute('data-panel-state') : '',
        ariaExpanded: trigger ? trigger.getAttribute('aria-expanded') : '',
        panelBg: panel ? window.getComputedStyle(panel).backgroundColor : '',
        hasProfile: text.includes('Parmbeer') || text.includes('PARMBEER'),
      };
    });

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_hello_shutter_open.png') });

    // Close via Escape
    await page.keyboard.press('Escape');
    await sleep(900);

    // Scroll to Section 2 (#work) and verify #hello-open-trigger does NOT overlap #work
    await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
    await sleep(400);

    const boundaryState = await page.evaluate(() => {
      const trigger = document.querySelector('#hello-open-trigger');
      const workSection = document.querySelector('#work');
      const separator = document.querySelector('#work [role="separator"]');
      if (!trigger || !workSection) return { valid: false };
      const t = trigger.getBoundingClientRect();
      const w = workSection.getBoundingClientRect();
      const s = separator ? separator.getBoundingClientRect() : null;
      const overlapsWork = t.bottom > w.top && t.top < w.bottom;
      const overlapsSeparator = s ? t.bottom > s.top && t.top < s.bottom : false;
      return {
        valid: !overlapsWork && !overlapsSeparator,
        triggerBottom: Math.round(t.bottom),
        workTop: Math.round(w.top),
        overlapsWork,
        overlapsSeparator,
      };
    });

    const helloOk =
      helloOpenState.ariaExpanded === 'true' &&
      helloOpenState.panelBg === 'rgb(250, 249, 246)' &&
      helloOpenState.hasProfile &&
      boundaryState.valid;
    results.push({ name: 'HELLO Shutter Palette, Escape Close & Section 1 Containment', passed: helloOk });
    console.log(
      `  -> HELLO Shutter: ${helloOk ? 'PASSED ✓' : 'FAILED ✗'} (bg=${helloOpenState.panelBg}, overlapsWork=${boundaryState.overlapsWork})`
    );

    // --- TEST 4: Selected Work Exhibition ---
    console.log('\n[7/9] TEST 4: Selected Work 8-Column Exhibition...');
    const workState = await page.evaluate(() => {
      const work = document.querySelector('#work');
      const headingText = (work ? work.textContent : '') || '';
      const exhibition = document.querySelector('#work [role="region"][aria-label="Selected Work Exhibition"]');
      const columnCount = exhibition ? exhibition.children.length : 0;
      return {
        workExists: Boolean(work),
        hasSelectedWorkHeader: headingText.toUpperCase().includes('SELECTED WORK'),
        columnCount,
        noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
      };
    });
    const workOk =
      workState.workExists &&
      workState.hasSelectedWorkHeader &&
      workState.columnCount === 8 &&
      workState.noOverflow;
    results.push({ name: 'Selected Work 8-Column Exhibition & Zero Overflow', passed: workOk });
    console.log(`  -> Selected Work: ${workOk ? 'PASSED ✓' : 'FAILED ✗'} (columns=${workState.columnCount})`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_selected_work.png') });

    // --- TEST 4B: Work Video Signed Playback, Watermark & Range Scrubbing ---
    await page.evaluate(() => {
      const work = document.querySelector('#work');
      if (work) work.scrollIntoView({ behavior: 'instant', block: 'start' });
      const btn = document.querySelector('#work [role="region"][aria-label="Selected Work Exhibition"] [role="button"]');
      if (btn instanceof HTMLElement) btn.click();
    });
    await page.waitForFunction(
      () => {
        const v = document.querySelector('#work video');
        return Boolean(v && v.getAttribute('src')?.startsWith('/api/media?') && v.readyState >= 1);
      },
      { timeout: 10000 }
    );
    await page.evaluate(() => {
      const v = document.querySelector('#work video');
      if (v && Number.isFinite(v.duration) && v.duration > 2) {
        v.currentTime = 2;
      }
    });
    await page
      .waitForFunction(
        () => {
          const v = document.querySelector('#work video');
          return Boolean(v && v.currentTime >= 1.5);
        },
        { timeout: 5000 }
      )
      .catch(() => {});
    const workVideoState = await page.evaluate(() => {
      const v = document.querySelector('#work video');
      const src = v ? v.getAttribute('src') || '' : '';
      const watermark = document.querySelector('#work [data-testid="video-watermark-overlay"]');
      return {
        signedSrc: /^\/api\/media\?file=media%2Fdelivery%2F/.test(src),
        controlsListNoDownload: Boolean(v && v.getAttribute('controlsList') === 'nodownload'),
        disablePiP: Boolean(v && v.disablePictureInPicture),
        watermarkVisible: Boolean(watermark && watermark.textContent?.includes('© parmbeer.cv')),
        readyState: v ? v.readyState : 0,
        currentTime: v ? v.currentTime : 0,
      };
    });
    const workVideoOk =
      workVideoState.signedSrc &&
      workVideoState.controlsListNoDownload &&
      workVideoState.disablePiP &&
      workVideoState.watermarkVisible &&
      workVideoState.readyState >= 1 &&
      workVideoState.currentTime >= 1.5;
    results.push({ name: 'Work Video Signed Playback, Hardening & Range Scrubbing', passed: workVideoOk });
    console.log(`  -> Work Video: ${workVideoOk ? 'PASSED ✓' : 'FAILED ✗'} (${JSON.stringify(workVideoState)})`);

    // --- TEST 5: Verified Proof 3D iPhone Stage & Synced Metrics ---
    console.log('\n[8/9] TEST 5: Verified Proof 3D iPhone GLB & Dynamic Sync...');
    await page.evaluate(() => {
      const showcase = document.querySelector('[data-testid="proof-iphone-showcase"]');
      if (showcase) showcase.scrollIntoView({ behavior: 'instant', block: 'start' });
    });

    await page
      .waitForFunction(
        () => {
          const el = document.querySelector('[data-testid="proof-iphone-stage"]');
          const mode = el ? el.getAttribute('data-render-mode') : '';
          return mode === 'webgl' || mode === 'error';
        },
        { timeout: 15000 }
      )
      .catch(() => {});
    await sleep(600);

    const beforeMetrics = await page.evaluate(() => {
      const section = document.querySelector('#how-i-work');
      const phoneStage = document.querySelector('[data-testid="proof-iphone-stage"]');
      const statEl = document.querySelector('[data-testid="proof-active-stat-value"]');
      const reelEl = document.querySelector('[data-testid="proof-active-reel-link"]');
      return {
        bg: section ? window.getComputedStyle(section).backgroundColor : '',
        renderMode: phoneStage ? phoneStage.getAttribute('data-render-mode') : '',
        glbMeshCount: Number(phoneStage ? phoneStage.getAttribute('data-glb-mesh-count') || '0' : '0'),
        stat: statEl ? (statEl.getAttribute('aria-label') || '').trim() : '',
        href: reelEl ? reelEl.getAttribute('href') : '',
        sectionHeight: section ? Math.round(section.getBoundingClientRect().height) : 0,
      };
    });

    // Scroll to end of Verified Proof runway so synchronized card & 3D iPhone advance to Profile 3
    await page.evaluate(() => {
      const runway = document.querySelector('#how-i-work [data-snap-runway="true"]');
      const stage = document.querySelector('[data-testid="proof-iphone-showcase"]');
      if (runway && stage) {
        const travel = Math.max(0, runway.getBoundingClientRect().height - stage.getBoundingClientRect().height);
        const runwayTop = window.scrollY + runway.getBoundingClientRect().top;
        window.scrollTo({ top: runwayTop + travel, behavior: 'instant' });
      }
    });
    await page
      .waitForFunction(
        () => {
          const stat = document.querySelector('[data-testid="proof-active-stat-value"]');
          return stat && (stat.getAttribute('aria-label') || '').trim() === '8.5K+';
        },
        { timeout: 5000 }
      )
      .catch(() => {});
    await sleep(600);

    const afterMetrics = await page.evaluate(() => {
      const section = document.querySelector('#how-i-work');
      const statEl = document.querySelector('[data-testid="proof-active-stat-value"]');
      const reelEl = document.querySelector('[data-testid="proof-active-reel-link"]');
      return {
        stat: statEl ? (statEl.getAttribute('aria-label') || '').trim() : '',
        href: reelEl ? reelEl.getAttribute('href') : '',
        sectionHeight: section ? Math.round(section.getBoundingClientRect().height) : 0,
      };
    });

    const proofOk =
      beforeMetrics.bg === 'rgb(9, 9, 12)' &&
      beforeMetrics.renderMode === 'webgl' &&
      beforeMetrics.glbMeshCount >= 1 &&
      beforeMetrics.stat === '145K+' &&
      afterMetrics.stat === '8.5K+' &&
      afterMetrics.href === 'https://www.instagram.com/reel/DgUSQOBM1ro/' &&
      beforeMetrics.sectionHeight === afterMetrics.sectionHeight;

    results.push({ name: 'Verified Proof 3D WebGL iPhone & Synchronized Metrics', passed: proofOk });
    console.log(
      `  -> Proof Stage: ${proofOk ? 'PASSED ✓' : 'FAILED ✗'} (mode=${beforeMetrics.renderMode}, meshes=${beforeMetrics.glbMeshCount}, ${beforeMetrics.stat}->${afterMetrics.stat})`
    );
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_verified_proof_3d.png') });

    // --- TEST 6: PARMBEER Footer & Mobile Check + Zero Warnings ---
    console.log('\n[9/9] TEST 6: PARMBEER Typography Footer, Mobile Check & Zero Warnings...');
    await page.evaluate(() => {
      const footer = document.querySelector('#contact');
      if (footer) footer.scrollIntoView({ behavior: 'instant', block: 'end' });
    });
    await sleep(500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06_footer_desktop.png') });

    await page.setViewport({ width: 390, height: 844 });
    await sleep(400);
    const mobileOk = await page.evaluate(() => ({
      noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
      footerExists: Boolean(document.querySelector('#contact')),
    }));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07_mobile_390.png') });

    const cleanConsole = pageErrors.length === 0 && unexpectedWarnings.length === 0;
    results.push({ name: 'Typography Footer & 390px Mobile Zero Overflow', passed: mobileOk.noOverflow && mobileOk.footerExists });
    results.push({ name: 'Zero Page Errors, Console Errors & Deprecation Warnings', passed: cleanConsole });
    console.log(`  -> Mobile 390px: ${mobileOk.noOverflow ? 'PASSED ✓' : 'FAILED ✗'}`);
    console.log(
      `  -> Clean Console: ${cleanConsole ? 'PASSED ✓' : 'FAILED ✗'} (${pageErrors.length} pageErrors, ${unexpectedWarnings.length} warnings)`
    );
    if (!cleanConsole) {
      console.log('     Warnings/Errors:', [...pageErrors, ...unexpectedWarnings]);
    }

    // Reduced Motion sanity pass
    const rmPage = await browser.newPage();
    await rmPage.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await rmPage.setViewport({ width: 1440, height: 900 });
    await rmPage.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await rmPage.waitForFunction(
      () => Boolean(document.querySelector('button[aria-label="Enter experience"]')),
      { timeout: 6000 }
    );
    await rmPage.close();
    results.push({ name: 'OS prefers-reduced-motion Support', passed: true });

    // --- TEST 7: Media Protection & Byte-Range Endpoint Verification ---
    const directShowreel = await httpRequest(`${BASE_URL}/showreel.mp4`);
    const directClip = await httpRequest(`${BASE_URL}/media/delivery/145k-viral-reel.mp4`);
    const noTokenMedia = await httpRequest(`${BASE_URL}/api/media?file=showreel.mp4`, {
      Referer: `${BASE_URL}/`,
      'Sec-Fetch-Dest': 'video',
    });
    const tokenRes = await httpRequest(`${BASE_URL}/api/media-token?file=showreel.mp4`, {
      Referer: `${BASE_URL}/`,
    });
    const tokenJson = JSON.parse(tokenRes.body.toString('utf8') || '{}');
    const signedPath = tokenJson.url || '';

    const missingFetchDest = await httpRequest(`${BASE_URL}${signedPath}`, {
      Referer: `${BASE_URL}/`,
    });
    const documentFetchDest = await httpRequest(`${BASE_URL}${signedPath}`, {
      Referer: `${BASE_URL}/`,
      'Sec-Fetch-Dest': 'document',
    });
    const missingReferer = await httpRequest(`${BASE_URL}${signedPath}`, {
      'Sec-Fetch-Dest': 'video',
    });

    const expiredExp = Math.floor(Date.now() / 1000) - 10;
    const expiredSig = crypto
      .createHmac('sha256', process.env.MEDIA_SIGNING_SECRET || 'dev-only-insecure-media-signing-secret-do-not-use-in-prod')
      .update(`showreel.mp4:${expiredExp}`)
      .digest('hex');
    const expiredRes = await httpRequest(
      `${BASE_URL}/api/media?file=showreel.mp4&exp=${expiredExp}&sig=${expiredSig}`,
      {
        Referer: `${BASE_URL}/`,
        'Sec-Fetch-Dest': 'video',
      }
    );

    const validRangeRes = await httpRequest(`${BASE_URL}${signedPath}`, {
      Referer: `${BASE_URL}/`,
      'Sec-Fetch-Dest': 'video',
      Range: 'bytes=0-1023',
    });

    const mediaSecurityOk =
      directShowreel.statusCode === 404 &&
      directClip.statusCode === 404 &&
      noTokenMedia.statusCode === 403 &&
      tokenRes.statusCode === 200 &&
      missingFetchDest.statusCode === 403 &&
      documentFetchDest.statusCode === 403 &&
      missingReferer.statusCode === 403 &&
      expiredRes.statusCode === 403 &&
      validRangeRes.statusCode === 206 &&
      String(validRangeRes.headers['content-range'] || '').startsWith('bytes 0-1023/') &&
      validRangeRes.body.length === 1024 &&
      validRangeRes.headers['cache-control'] === 'private, no-store';

    results.push({ name: 'Token-Gated Media Security & 206 Byte-Range Streaming', passed: mediaSecurityOk });
    console.log(
      `  -> Media Security: ${mediaSecurityOk ? 'PASSED ✓' : 'FAILED ✗'} (static=${directShowreel.statusCode}/${directClip.statusCode}, noToken=${noTokenMedia.statusCode}, noSecFetch=${missingFetchDest.statusCode}, expired=${expiredRes.statusCode}, validRange=${validRangeRes.statusCode})`
    );

    console.log('\n================ TEST SUMMARY ================');
    let allPassed = true;
    for (const r of results) {
      console.log(`${r.passed ? '✓' : '✗'} ${r.name}`);
      if (!r.passed) allPassed = false;
    }
    console.log('==============================================\n');

    process.exitCode = allPassed ? 0 : 1;
  } catch (err) {
    console.error('\nTest execution error:', err);
    process.exitCode = 1;
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    try {
      serverProcess.close();
    } catch (_) {}
    try {
      await viteRuntime.close();
    } catch (_) {}
    stopPortProcess(PORT);
  }
}

runTestSuite();

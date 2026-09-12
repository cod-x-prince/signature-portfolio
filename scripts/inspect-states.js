import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9222;

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch(e) { reject(e); } });
    }).on('error', reject);
  });
}

class CDPClient {
  constructor(wsUrl) { this.wsUrl = wsUrl; this.id = 1; this.callbacks = new Map(); }
  async connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
      this.ws.onmessage = (event) => {
        const msg = JSON.parse(event.data.toString());
        if (msg.id && this.callbacks.has(msg.id)) {
          const { resolve, reject } = this.callbacks.get(msg.id);
          this.callbacks.delete(msg.id);
          if (msg.error) reject(msg.error); else resolve(msg.result);
        }
      };
    });
  }
  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.id++;
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evaluate(expression) {
    const res = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    return res.result ? res.result.value : null;
  }
  async screenshot(outPath) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(outPath, Buffer.from(res.data, 'base64'));
  }
  close() { if (this.ws) this.ws.close(); }
}

async function main() {
  const chromeProcess = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--window-size=1440,900',
    '--no-sandbox',
    'http://localhost:3000'
  ]);

  try {
    await sleep(2500);
    const versionData = await fetchJson(`http://127.0.0.1:${PORT}/json/list`);
    const target = versionData.find(p => p.type === 'page') || versionData[0];
    const cdp = new CDPClient(target.webSocketDebuggerUrl);
    await cdp.connect();

    const artifactDir = 'C:\\Users\\ssang\\.gemini\\antigravity\\brain\\a8ae229e-2829-4db6-9191-2802680fe5b4';

    // Wait for Signature animation to complete (2.5s)
    await sleep(2500);
    await cdp.evaluate(`
      (() => {
        const btn = document.querySelector('div[role="button"][aria-label="Enter experience"]');
        if (btn) {
          btn.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
        }
      })()
    `);
    await sleep(800);

    // Skip video and start handoff
    await cdp.evaluate(`
      (() => {
        const skipBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('SKIP'));
        if (skipBtn) skipBtn.click();
      })()
    `);
    await sleep(1000);

    // Scroll to complete handoff
    await cdp.evaluate(`
      (() => {
        window.dispatchEvent(new WheelEvent('wheel', { deltaY: 200, bubbles: true }));
      })()
    `);
    await sleep(1800);

    // 1. Wait for Auto-Intro cycle to complete (Open -> 2.5s hold -> Close to resting circle)
    await sleep(4800);
    // Capture State 1: Resting Closed HELLO circle
    await cdp.screenshot(path.join(artifactDir, 'hello_state_1_closed.png'));
    console.log('Saved hello_state_1_closed.png');

    // 2. User clicks HELLO button to expand
    await cdp.evaluate(`
      (() => {
        const btn = Array.from(document.querySelectorAll('div, button')).find(el => el.textContent && el.textContent.trim() === 'HELLO');
        if (btn) btn.click();
      })()
    `);
    await sleep(140);
    // Capture State 2: Morphing Open
    await cdp.screenshot(path.join(artifactDir, 'hello_state_2_opening.png'));
    console.log('Saved hello_state_2_opening.png');

    // 3. Fully Expanded State
    await sleep(650);
    await cdp.screenshot(path.join(artifactDir, 'hello_state_3_expanded.png'));
    console.log('Saved hello_state_3_expanded.png');

    // 4. Click Close
    await cdp.evaluate(`
      (() => {
        const closeBtn = document.querySelector('button[data-action="close"]');
        if (closeBtn) closeBtn.click();
      })()
    `);
    await sleep(140);
    // Capture State 4: Morphing Closed
    await cdp.screenshot(path.join(artifactDir, 'hello_state_4_closing.png'));
    console.log('Saved hello_state_4_closing.png');

    cdp.close();
  } catch(e) {
    console.error(e);
  } finally {
    chromeProcess.kill();
  }
}
main();

import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9222;

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 1;
    this.callbacks = new Map();
  }

  async connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
      this.ws.onmessage = (event) => {
        const msg = JSON.parse(event.data.toString());
        if (msg.method === 'Runtime.consoleAPICalled') {
          console.log('[BROWSER CONSOLE]', msg.params.type, msg.params.args.map(a => a.value || a.description).join(' '));
        }
        if (msg.id && this.callbacks.has(msg.id)) {
          const { resolve, reject } = this.callbacks.get(msg.id);
          this.callbacks.delete(msg.id);
          if (msg.error) reject(msg.error);
          else resolve(msg.result);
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
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    return res.result ? res.result.value : null;
  }

  async captureScreenshot(outputPath) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    const buffer = Buffer.from(res.data, 'base64');
    fs.writeFileSync(outputPath, buffer);
    console.log('Saved screenshot to:', outputPath);
  }

  close() {
    if (this.ws) this.ws.close();
  }
}

async function main() {
  console.log('Launching headless Chrome...');
  const chromeProcess = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--window-size=1440,900',
    '--no-sandbox',
    'http://localhost:3000'
  ]);

  try {
    await sleep(3000);

    const versionData = await fetchJson(`http://127.0.0.1:${PORT}/json/list`);
    const target = versionData.find(p => p.type === 'page') || versionData[0];
    if (!target) throw new Error('No page target found');

    const cdp = new CDPClient(target.webSocketDebuggerUrl);
    await cdp.connect();

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('DOM.enable');

    await sleep(4000);
    await cdp.evaluate(`document.body.click()`);
    await sleep(600);
    await cdp.evaluate(`
      (() => {
        const video = document.querySelector('video');
        if (video) {
          video.currentTime = 999;
          video.dispatchEvent(new Event('ended'));
        }
      })()
    `);
    await sleep(600);
    await cdp.evaluate(`window.dispatchEvent(new WheelEvent('wheel', { deltaY: 100 }))`);
    await sleep(2500);

    console.log('Clicking HELLO...');
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x: 1335,
      y: 65,
      button: 'left',
      clickCount: 1
    });
    await sleep(50);
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: 1335,
      y: 65,
      button: 'left',
      clickCount: 1
    });

    await sleep(1500);

    // Read pixel data directly from the WebGL canvas!
    const pixelReport = await cdp.evaluate(`
      (() => {
        const region = document.querySelector('[role="region"]');
        const sheet = region ? region.querySelector('.will-change-transform') : null;
        const canvas = sheet ? sheet.querySelector('canvas') : null;
        if (!canvas) return { error: 'No canvas found' };

        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        if (!gl) return { error: 'No webgl context' };

        // Read 10 sample pixels across center and flanks
        const pixels = new Uint8Array(4);
        const samples = [];
        const testCoords = [
          { x: Math.floor(canvas.width * 0.2), y: Math.floor(canvas.height * 0.5) },
          { x: Math.floor(canvas.width * 0.5), y: Math.floor(canvas.height * 0.5) },
          { x: Math.floor(canvas.width * 0.8), y: Math.floor(canvas.height * 0.5) }
        ];

        for (const coord of testCoords) {
          gl.readPixels(coord.x, coord.y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
          samples.push({
            coord,
            rgba: [pixels[0], pixels[1], pixels[2], pixels[3]]
          });
        }

        return {
          canvasWidth: canvas.width,
          canvasHeight: canvas.height,
          clientWidth: canvas.clientWidth,
          clientHeight: canvas.clientHeight,
          samples
        };
      })()
    `);

    console.log('Pixel Report:', JSON.stringify(pixelReport, null, 2));

    const artifactDir = path.resolve('C:\\Users\\ssang\\.gemini\\antigravity\\brain\\a8ae229e-2829-4db6-9191-2802680fe5b4');
    const screenshotPath = path.join(artifactDir, 'expanded_hello_hero.png');
    await cdp.captureScreenshot(screenshotPath);

    cdp.close();
  } catch (err) {
    console.error('Error during inspection:', err);
  } finally {
    chromeProcess.kill();
  }
}

main();

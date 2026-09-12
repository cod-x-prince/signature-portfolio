import { spawn } from 'child_process';
import http from 'http';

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

    const shaderTest = await cdp.evaluate(`
      (() => {
        const canvas = document.createElement('canvas');
        canvas.width = 1400; canvas.height = 360;
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        if (!gl) return { error: 'No webgl' };

        const vs = \`
          precision mediump float;
          attribute vec2 position;
          attribute vec2 uv;
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }
        \`;

        const fs = \`
          precision highp float;
          uniform float uTime;
          uniform vec2 uResolution;
          uniform vec2 uMouse;
          uniform float uOpacity;
          uniform float uIsDark;
          uniform float uMotionActive;
          varying vec2 vUv;

          vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
          vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
          vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

          float snoise(vec2 v) {
            const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
            vec2 i  = floor(v + dot(v, C.yy));
            vec2 x0 = v - i + dot(i, C.xx);
            vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
            vec4 x12 = x0.xyxy + C.xxzz;
            x12.xy -= i1;
            i = mod289(i);
            vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
            vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
            m = m * m; m = m * m;
            vec3 x = 2.0 * fract(p * C.www) - 1.0;
            vec3 h = abs(x) - 0.5;
            vec3 ox = floor(x + 0.5);
            vec3 a0 = x - ox;
            m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
            vec3 g;
            g.x  = a0.x  * x0.x  + h.x  * x0.y;
            g.yz = a0.yz * x12.xz + h.yz * x12.yw;
            return 130.0 * dot(m, g);
          }

          void main() {
            vec2 uv = vUv;
            float aspect = uResolution.x / max(uResolution.y, 1.0);
            vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

            // Stately continuous temporal flow (~8-12s cycle)
            float t = uTime * 0.10 * uMotionActive;
            vec2 mouseOffset = (uMouse - 0.5) * 0.08;

            // ─── 1. CINEMATIC ORGANIC LIGHT SPINE (ONE BROAD RISE + ONE DESCENT) ───
            // Low-frequency non-periodic path (fabric moving through air, NOT a sine wave)
            float spineRise = sin(p.x * 0.90 - t * 0.55) * 0.085;
            float spineDip  = cos(p.x * 1.45 + t * 0.35) * 0.040;
            float spineWarp = snoise(vec2(p.x * 0.65 - t * 0.20, t * 0.15)) * 0.050;
            float asymmetryY = p.x * 0.020; // Subtle natural tilt
            float spineY     = spineRise + spineDip + spineWarp + asymmetryY + mouseOffset.y * 0.20;
            float dist       = abs(p.y - spineY);

            // Horizontal envelope (spans ~75-90% of width with graceful asymmetric tapering)
            float horizEnv   = exp(-pow((p.x + 0.03) * 0.68, 2.0));

            // Central portrait focal proximity (strongest near torso/shoulder x ~ 0.04)
            float focalProximity = exp(-pow((p.x - 0.04) * 1.20, 2.0));

            // ─── 2. THREE PERCEPTUAL LEVELS (CORE > BLOOM > RESIDUE) ───
            // A. Luminous Core: Substantial 20-35px visual thickness (0.050 - 0.085 normalized)
            float coreThickness = 0.050 + 0.035 * focalProximity + 0.008 * sin(p.x * 1.8 - t * 0.5);
            float coreDensity   = exp(-pow(dist / max(coreThickness, 0.008), 2.4)) * horizEnv;
            
            // Subtle internal flow stream
            float internalStream = 0.90 + 0.10 * snoise(vec2(p.x * 2.2 - t * 0.8, p.y * 5.0));
            coreDensity *= internalStream;

            // B. Soft Bloom: Broader diffusion wrapping the core
            float bloomThickness = 0.115 + 0.055 * focalProximity;
            float bloomDensity   = exp(-pow(dist / max(bloomThickness, 0.015), 1.7)) * horizEnv;

            // C. Atmospheric Residue: Very subtle outer falloff cleanly dissolving into graphite
            float residueThickness = 0.200 + 0.065 * focalProximity;
            float residueDensity   = exp(-pow(dist / max(residueThickness, 0.030), 1.35)) * horizEnv * 0.12;

            // ─── 3. CINEMATIC INCANDESCENT WARMTH PALETTE ───
            // Core: #F4E8D7 | Mid: #D9B899 | Outer: #A88772
            vec3 colCore    = vec3(0.957, 0.910, 0.843); // #F4E8D7 Incandescent Warm Core
            vec3 colMid     = vec3(0.851, 0.722, 0.600); // #D9B899 Warm Amber-Champagne Bloom
            vec3 colOuter   = vec3(0.659, 0.529, 0.447); // #A88772 Warm Mineral Terracotta

            // Layered color blending
            vec3 lightCol = mix(colOuter, colMid, smoothstep(0.02, 0.36, bloomDensity));
            lightCol = mix(lightCol, colCore, smoothstep(0.12, 0.75, coreDensity));

            // Dynamic 3% organic exposure breathing
            float shimmer = 0.97 + 0.03 * sin(uTime * 0.50 * uMotionActive);
            lightCol *= shimmer;

            // Concentrated alpha hierarchy: Core is dominant, outer residue is clean and subtle
            float alpha = clamp(coreDensity * 0.96 + bloomDensity * 0.50 + residueDensity * 0.12, 0.0, 0.98) * uOpacity;

            gl_FragColor = vec4(lightCol, alpha);
          }
        \`;

        const vShader = gl.createShader(gl.VERTEX_SHADER);
        gl.shaderSource(vShader, vs);
        gl.compileShader(vShader);

        const fShader = gl.createShader(gl.FRAGMENT_SHADER);
        gl.shaderSource(fShader, fs);
        gl.compileShader(fShader);

        const prog = gl.createProgram();
        gl.attachShader(prog, vShader);
        gl.attachShader(prog, fShader);
        gl.linkProgram(prog);

        return {
          vsOk: gl.getShaderParameter(vShader, gl.COMPILE_STATUS),
          fsOk: gl.getShaderParameter(fShader, gl.COMPILE_STATUS),
          linkOk: gl.getProgramParameter(prog, gl.LINK_STATUS),
          fsLog: gl.getShaderInfoLog(fShader)
        };
      })()
    `);

    console.log('Champagne Sculpture Shader Test:', shaderTest);
    cdp.close();
  } catch(e) {
    console.error(e);
  } finally {
    chromeProcess.kill();
  }
}
main();

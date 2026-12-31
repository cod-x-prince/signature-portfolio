import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import fs from 'node:fs';
import path from 'node:path';

function loadEnvLocalSecret() {
  if (process.env.MEDIA_SIGNING_SECRET) return;
  const envLocalPath = path.resolve('./.env.local');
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

function localMediaApiDevPlugin() {
  return {
    name: 'local-media-api-dev',
    configureServer(server) {
      loadEnvLocalSecret();
      server.middlewares.use(async (req, res, next) => {
        const reqPath = (req.url || '').split('?')[0];
        if (
          reqPath === '/package.json' ||
          reqPath.startsWith('/.env') ||
          reqPath.startsWith('/media-originals/') ||
          reqPath.startsWith('/server-media/')
        ) {
          res.statusCode = 404;
          res.end('Not Found');
          return;
        }
        if (reqPath !== '/api/media-token' && reqPath !== '/api/media' && reqPath !== '/api/leads') {
          return next();
        }
        try {
          const modPath =
            reqPath === '/api/media-token'
              ? '/api/media-token.ts'
              : reqPath === '/api/media'
                ? '/api/media.ts'
                : '/api/leads.ts';
          const mod = await server.ssrLoadModule(modPath);
          await mod.default(req, res);
        } catch (err) {
          next(err);
        }
      });
    },
  };
}

export default defineConfig({
  output: 'static',
  site: 'https://parmbeer.cv',
  integrations: [react()],
  vite: {
    plugins: [localMediaApiDevPlugin()],
    resolve: {
      alias: {
        '@': path.resolve('./src'),
      },
    },
    build: {
      chunkSizeWarningLimit: 750,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'react-vendor',
                test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 20,
              },
              {
                name: 'three-examples',
                test: /node_modules[\\/]three[\\/]examples/,
                priority: 15,
              },
              {
                name: 'three-core',
                test: /node_modules[\\/]three[\\/]/,
                priority: 10,
              },
              {
                name: 'framer-motion',
                test: /node_modules[\\/]framer-motion[\\/]/,
                priority: 5,
              },
            ],
          },
        },
      },
    },
  },
});

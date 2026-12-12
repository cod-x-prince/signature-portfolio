import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import path from 'path';

export default defineConfig({
  output: 'static',
  site: 'https://parmbeersingh.vercel.app',
  integrations: [react()],
  vite: {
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
                name: 'three-examples',
                test: /node_modules[\\/]three[\\/]examples/,
              },
              {
                name: 'three-core',
                test: /node_modules[\\/]three[\\/]/,
              },
              {
                name: 'framer-motion',
                test: /node_modules[\\/]framer-motion[\\/]/,
              },
            ],
          },
        },
      },
    },
  },
});

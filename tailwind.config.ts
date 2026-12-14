import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        charcoal: '#09090C',
        'charcoal-soft': '#111116',
        'off-white': '#FAF9F6',
        'off-white-soft': '#F2F0EB',
        'text-warm-white': '#FAF9F6',
        'text-charcoal': '#151515',
        'line-dark': 'rgba(250, 249, 246, 0.14)',
        'line-light': 'rgba(21, 21, 21, 0.12)',
        accent: '#FF8B4D',
      },
      fontFamily: {
        display: ['var(--font-display)', '"Clash Display"', 'sans-serif'],
        serif: ['var(--font-serif)', '"Playfair Display"', 'serif'],
        sans: ['var(--font-sans)', '"Satoshi"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-sans)', '"Satoshi"', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;

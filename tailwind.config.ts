import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        charcoal: '#111111',
        'charcoal-soft': '#181818',
        'off-white': '#F1EEE7',
        'off-white-soft': '#EAE6DE',
        'text-warm-white': '#F7F6F2',
        'text-charcoal': '#151515',
        'line-dark': 'rgba(247, 246, 242, 0.14)',
        'line-light': 'rgba(21, 21, 21, 0.12)',
        accent: '#FF8B4D',
      },
      fontFamily: {
        display: ['var(--font-display)', '"Clash Display"', 'sans-serif'],
        serif: ['var(--font-serif)', '"Playfair Display"', 'serif'],
        sans: ['var(--font-sans)', '"Satoshi"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['monospace'],
      },
    },
  },
  plugins: [],
};

export default config;

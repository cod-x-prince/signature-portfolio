import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: 'var(--charcoal)',
        'charcoal-soft': 'var(--charcoal-soft)',
        'off-white': 'var(--off-white)',
        'off-white-soft': 'var(--off-white-soft)',
        'line-dark': 'var(--line-dark)',
        'line-light': 'var(--line-light)',
      },
      fontFamily: {
        display: ['"Clash Display"', 'sans-serif'],
        serif: ['"Playfair Display"', 'serif'],
        sans: ['"Satoshi"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;

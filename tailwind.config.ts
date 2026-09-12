import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './content/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        charcoal: 'var(--charcoal)',
        'charcoal-soft': 'var(--charcoal-soft)',
        'off-white': 'var(--off-white)',
        'off-white-soft': 'var(--off-white-soft)',
        'line-dark': 'var(--line-dark)',
        'line-light': 'var(--line-light)',
        accent: 'var(--accent, #8C8D45)',
        'accent-muted': 'var(--accent-muted, rgba(140, 141, 69, 0.7))',
        'world-bg': 'var(--bg-world)',
        'world-fg': 'var(--fg-world-primary)',
        'world-fg-sec': 'var(--fg-world-secondary)',
        'world-fg-ter': 'var(--fg-world-tertiary)',
        'world-line-idle': 'var(--line-world-idle)',
        'world-line-active': 'var(--line-world-active)',
        'world-border': 'var(--border-world-subtle)',
        'world-surface': 'var(--surface-world)',
      },
      fontFamily: {
        display: ['"Clash Display"', 'sans-serif'],
        serif: ['var(--font-serif)', '"Playfair Display"', 'serif'],
        sans: ['"Satoshi"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;

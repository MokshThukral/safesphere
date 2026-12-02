import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        navy: { 800: '#1a1f37', 900: '#111528', 950: '#0d1020' },
        accent: { DEFAULT: '#6366f1', light: '#818cf8', dark: '#4f46e5' },
        success: { DEFAULT: '#22c55e', light: '#86efac' },
        danger: { DEFAULT: '#ef4444', light: '#fca5a5' },
        warning: { DEFAULT: '#f59e0b', light: '#fcd34d' },
        info: { DEFAULT: '#3b82f6', light: '#93c5fd' },
        surface: { DEFAULT: '#ffffff', dark: '#1e2030' },
        card: { DEFAULT: '#ffffff', dark: '#232738' },
      },
    },
  },
  plugins: [],
};
export default config;

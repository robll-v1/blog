import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/layouts/**/*.{js,ts,jsx,tsx,mdx}',
    './src/lib/**/*.{js,ts,jsx,tsx,mdx}',
    './content/**/*.{md,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        midnight: '#050b16',
        synth: {
          pink: '#ff4ecd',
          blue: '#2ff0ff',
          lime: '#b1ff5c',
          yellow: '#ffe66d',
        },
        surface: {
          100: 'rgba(9, 15, 24, 0.7)',
          200: 'rgba(12, 20, 33, 0.85)',
        },
      },
      boxShadow: {
        neon: '0 0 25px rgba(47, 240, 255, 0.35)',
      },
      backgroundImage: {
        'scanlines':
          'repeating-linear-gradient(180deg, transparent 0, transparent 8px, rgba(255,255,255,0.02) 8px, rgba(255,255,255,0.02) 10px)',
        'grid-gradient':
          'linear-gradient(120deg, rgba(255,78,205,0.2), rgba(47,240,255,0.25))',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: 0.8 },
          '50%': { opacity: 1 },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'pulse-glow': 'pulseGlow 4s ease-in-out infinite',
        float: 'float 8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;

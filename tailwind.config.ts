import type { Config } from 'tailwindcss'
import animate from 'tailwindcss-animate'

export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#05070D',
        panel: '#0B1020',
        surface: '#121A2E',
        edge: '#1A2440',
        cyan: '#00F0FF',
        magenta: '#FF2BD6',
        volt: '#F7FF4A',
        mint: '#39FF88',
        amber: '#FFB000',
        danger: '#FF3B6B',
        violet: '#7A5CFF',
        mist: '#A8BDD1',
        muted: '#6F8199',
      },
      fontFamily: {
        sans: ['Noto Sans', 'Microsoft YaHei', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      boxShadow: {
        neon: '0 0 0 1px rgba(0,240,255,.35), 0 0 24px rgba(0,240,255,.12)',
        magenta: '0 0 0 1px rgba(255,43,214,.35), 0 0 24px rgba(255,43,214,.12)',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        scan: 'scan 6s linear infinite',
        'pulse-glow': 'pulseGlow 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [animate],
} satisfies Config

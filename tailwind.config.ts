import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        // ── PRIMARY — Navy / Azul marinho ─────────────────────────
        // Confiança, profissionalismo veterinário. Tom principal: brand-600.
        brand: {
          50:  '#EBF1F8',
          100: '#CFE0EE',
          200: '#9BC0DC',
          300: '#6798C2',
          400: '#3E73A4',
          500: '#285689',
          600: '#1F4068',  // main
          700: '#173052',
          800: '#0F213B',
          900: '#081428',
        },
        // ── ACCENT VIVO — Ciano "Petshop fun" ─────────────────────
        sky: {
          50:  '#E5FAFF',
          100: '#C3F2FF',
          200: '#8FE8FF',
          300: '#5EDDFF',
          400: '#50E7FF',  // main
          500: '#14C5E6',
          600: '#0DA0BC',
          700: '#097A8F',
          800: '#075F70',
        },
        // ── CALOR — Mustard / honey ───────────────────────────────
        sun: {
          50:  '#FEF6E0',
          100: '#FCE8A8',
          200: '#F8D571',
          300: '#F2BF40',
          400: '#E8B017',  // main
          500: '#C29411',
          600: '#97720D',
          700: '#6E5409',
        },
        // ── NEUTROS QUENTES ───────────────────────────────────────
        cream: {
          50:  '#FFFBF4',
          100: '#FBF4E5',
          200: '#F2E6CC',
          300: '#DCC9A5',
          400: '#BEA77F',
          500: '#8E7E5C',
        },
        ink: {
          50:  '#F5F5F4',
          100: '#E7E5E1',
          200: '#C9C5BD',
          300: '#9B968B',
          400: '#6B6760',
          500: '#454239',
          600: '#2B2924',
          700: '#1A1916',
        },
        // ── ALIASES (compat com classes antigas) ──────────────────
        // coral → sky (era accent CTA, agora ciano cumpre esse papel)
        coral: {
          50:  '#E5FAFF',
          100: '#C3F2FF',
          200: '#8FE8FF',
          300: '#5EDDFF',
          400: '#50E7FF',
          500: '#14C5E6',
          600: '#0DA0BC',
          700: '#097A8F',
        },
        // gold → sun (amarelo)
        gold: {
          50:  '#FEF6E0',
          100: '#FCE8A8',
          200: '#F8D571',
          300: '#F2BF40',
          400: '#E8B017',
          500: '#C29411',
          600: '#97720D',
          700: '#6E5409',
        },
        // butter → sun
        butter: {
          100: '#FCE8A8',
          200: '#F8D571',
          300: '#F2BF40',
          400: '#E8B017',
          500: '#C29411',
        },
        // berry → sky (lighter shades)
        berry: {
          100: '#C3F2FF',
          200: '#8FE8FF',
          300: '#5EDDFF',
          400: '#50E7FF',
          500: '#14C5E6',
        },
        // ivory → cream
        ivory: {
          50:  '#FFFBF4',
          100: '#FBF4E5',
          200: '#F2E6CC',
          300: '#DCC9A5',
          400: '#BEA77F',
          500: '#8E7E5C',
        },
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(20, 25, 22, 0.04), 0 4px 16px rgba(20, 25, 22, 0.04)',
        lift: '0 2px 4px rgba(20, 25, 22, 0.06), 0 12px 28px rgba(20, 25, 22, 0.08)',
        ring: '0 0 0 4px rgba(31, 64, 104, 0.12)',
        glow: '0 8px 24px rgba(80, 231, 255, 0.30)',
        warm: '0 8px 24px rgba(232, 176, 23, 0.30)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '60%': { transform: 'scale(1.02)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'soft-bounce': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-3px)' },
        },
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 rgba(80, 231, 255, 0.6)' },
          '100%': { boxShadow: '0 0 0 8px rgba(80, 231, 255, 0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 200ms ease-out',
        'pop-in': 'pop-in 240ms cubic-bezier(0.34, 1.56, 0.64, 1)',
        'soft-bounce': 'soft-bounce 1.6s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 1.6s ease-out infinite',
        shimmer: 'shimmer 2s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;

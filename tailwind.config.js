/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        base: {
          950: '#08080c',
          900: '#0b0b10',
          850: '#101018',
          800: '#15151f',
          700: '#1d1d2a',
          600: '#27273a',
        },
        accent: {
          violet: '#7c5cff',
          magenta: '#e646b8',
          cyan: '#3ce7d6',
        },
      },
      fontFamily: {
        display: ['Manrope', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #7c5cff 0%, #c14fd6 50%, #3ce7d6 100%)',
        'glow-radial': 'radial-gradient(circle at 50% 0%, rgba(124,92,255,0.25), transparent 60%)',
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(0,0,0,0.45)',
        glow: '0 0 24px rgba(124,92,255,0.35)',
      },
      animation: {
        'eq-bar': 'eqBar 0.9s ease-in-out infinite',
        'spin-slow': 'spin 6s linear infinite',
        'fade-in': 'fadeIn 0.4s ease-out forwards',
        'slide-up': 'slideUp 0.35s ease-out forwards',
      },
      keyframes: {
        eqBar: {
          '0%, 100%': { transform: 'scaleY(0.3)' },
          '50%': { transform: 'scaleY(1)' },
        },
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        slideUp: {
          from: { opacity: 0, transform: 'translateY(12px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#07090C',
          DEFAULT: '#0B0D10',
          900: '#0F1217',
          800: '#141920',
          700: '#1A212B',
          600: '#242D3A',
        },
        gold: {
          light: '#F5E6B3',
          warm: '#E5C158',
          DEFAULT: '#D4AF37',
          deep: '#B38B21',
          antique: '#997316',
          dark: '#5C4407',
        },
        ivory: {
          DEFAULT: '#F5F2EB',
          muted: '#D8D4C7',
          dim: '#A8A498',
          dark: '#736F65'
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'gold-glow': '0 0 25px -5px rgba(212, 175, 55, 0.25)',
        'gold-glow-lg': '0 0 40px -5px rgba(212, 175, 55, 0.35)',
        'obsidian-card': '0 10px 30px -10px rgba(0, 0, 0, 0.8), 0 0 1px 1px rgba(212, 175, 55, 0.1)',
      }
    },
  },
  plugins: [],
}

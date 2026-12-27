/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        espresso: { DEFAULT: '#2A1A12', soft: '#46301F' },
        cream: '#F6F1E8',
        tile: '#EDE5D8',
        line: '#E3D9C8',
        muted: '#6F5E52',
        caramel: { DEFAULT: '#9C5A25', dark: '#7E4719' },
        sand: '#D9B36C',
      },
      fontFamily: {
        sans: ['Figtree', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}

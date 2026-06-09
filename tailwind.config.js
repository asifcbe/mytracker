/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Block category colors
        prayer: '#14b8a6',   // teal
        quran: '#a855f7',    // purple
        arabic: '#f59e0b',   // amber
        work: '#3b82f6',     // blue
        reading: '#f87171',  // coral
        rest: '#9ca3af',     // gray
        buffer: '#ec4899',   // pink
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

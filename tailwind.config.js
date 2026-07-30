/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#10151A',
        surface: '#161D24',
        surfaceAlt: '#1D262E',
        gridline: '#232F38',
        line: '#2C3A44',
        teal: '#4FD1C5',
        tealDim: '#2E5D58',
        redpen: '#E8593B',
        text: '#EAF0EF',
        textMuted: '#7C8E93',
        textFaint: '#4C5C61',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"IBM Plex Sans"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"Segoe UI"', 'sans-serif'],
        mono: ['ui-monospace', '"SF Mono"', 'Menlo', 'monospace'],
      },
      colors: {
        ink: '#14181c',
        paper: '#f6f3ea',
        soot: '#0c0f12',
        panel: '#171c21',
        line: '#2c343d',
        caution: '#ffe14a',
        ember: '#ff6a3d',
      },
    },
  },
  plugins: [],
}

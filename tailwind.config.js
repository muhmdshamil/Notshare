/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef9ff',
          100: '#d9f0ff',
          200: '#bce5ff',
          300: '#8ed5ff',
          400: '#55beff',
          500: '#2aa7ff',
          600: '#1589e7',
          700: '#126fc0',
          800: '#145a99',
          900: '#144a7d',
        },
      },
    },
  },
  plugins: [],
}

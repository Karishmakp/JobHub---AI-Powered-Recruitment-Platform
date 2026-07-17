/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef0ff',
          100: '#e0e3ff',
          200: '#c3c8ff',
          300: '#9ea5ff',
          400: '#7a7ff5',
          500: '#5b5fe8',
          600: '#4f46e0',
          700: '#4338ca',
          800: '#372ea3',
          900: '#2d2680',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

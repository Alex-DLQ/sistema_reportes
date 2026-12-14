/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        ink: '#1c2b24',
        paper: '#f3efe6',
        forest: '#12382c',
        leaf: '#1f7a4d',
        clay: '#9a3412',
      },
    },
  },
  plugins: [],
};

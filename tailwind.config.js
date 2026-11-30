/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        lumen: {
          blue: '#1B3A6B',
          gold: '#C9A84C',
          light: '#F5F7FA',
        },
      },
    },
  },
  plugins: [],
}

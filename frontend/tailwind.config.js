/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        medical: {
          blue: '#2C5F8D',
          teal: '#4A90A4',
          light: '#E8F4F8',
          gray: '#F5F7FA',
        }
      }
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Custom yummy theme colors
        yummy: {
          orange: '#FF6B35',
          yellow: '#FFC947',
          cream: '#FFF8E7',
          brown: '#4A3728',
          green: '#2ECC71',
        }
      }
    },
  },
  plugins: [],
}

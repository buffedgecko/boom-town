/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#ff6b35',
        secondary: '#f7c948',
        accent: '#00d4aa',
        dark: '#1a1a2e',
        darker: '#16213e',
      }
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  mode: "jit",
  darkMode: "media", // Use system preference for dark mode
  content: [
    "./popup.tsx",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: "#2EA44F", // GitHub green as specified
        "primary-dark": "#2C974B",
        "primary-light": "#34D058"
      }
    }
  },
  plugins: []
}
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#1a73e8", // Example: Slate & Gold or User's choice
        secondary: "#fbcc05",
      }
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        neonRed: "#ff0044",
        neonGreen: "#10b981",
        neonBlue: "#0088ff",
      },
      boxShadow: {
        neon: "0 0 15px rgba(255, 0, 68, 0.9), 0 0 30px rgba(255, 0, 68, 0.6)",
        blueGlow: "0 0 12px rgba(0, 136, 255, 0.8)",
      }
    },
  },
  plugins: [],
}

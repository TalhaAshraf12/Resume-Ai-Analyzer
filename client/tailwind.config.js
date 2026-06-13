/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        body: ["'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        ink: {
          50: "#f0f0f5",
          100: "#d9d9e8",
          200: "#b3b3d1",
          300: "#8080b0",
          400: "#5c5c99",
          500: "#3d3d80",
          600: "#2d2d6b",
          700: "#1e1e56",
          800: "#121240",
          900: "#0a0a2e",
          950: "#060620",
        },
        acid: {
          300: "#b8ff57",
          400: "#a0f040",
          500: "#84e020",
        },
        rose: {
          neon: "#ff3d71",
        },
      },
    },
  },
  plugins: [],
};

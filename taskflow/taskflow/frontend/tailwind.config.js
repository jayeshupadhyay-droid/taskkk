/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: "#2D5F4C",
          soft: "#E3EDE8",
        },
        brass: {
          DEFAULT: "#B8863F",
          soft: "#F6EDDD",
        },
        brick: {
          DEFAULT: "#A6432E",
          soft: "#F5E4DF",
        },
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        sans: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};

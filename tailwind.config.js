/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#0B5D3B", dark: "#073d27", light: "#e8f5ee" },
        gold: "#C9A227",
      },
    },
  },
  plugins: [],
}


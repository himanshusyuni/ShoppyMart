/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: v("bg"),
        paper: v("paper"),
        ink: v("ink"),
        muted: v("muted"),
        line: v("line"),
        leaf: v("leaf"),
        deep: v("deep"),
        lemon: v("lemon"),
        tomato: v("tomato"),
      },
      fontFamily: {
        display: ['"Rubik"', "system-ui", "sans-serif"],
        sans: ['"Figtree"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgb(16 35 28 / .06), 0 8px 24px -12px rgb(16 35 28 / .18)",
      },
    },
  },
  plugins: [],
};

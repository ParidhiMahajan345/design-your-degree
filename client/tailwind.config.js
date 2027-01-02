/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17233D",
        parchment: "#EFE7D8",
        paper: "#FBF9F3",
        brass: "#A9813C",
        "brass-dark": "#8C6C2F",
        forest: "#2F5233",
        rust: "#8C3B2E",
        slate: "#5B6472",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        sans: ["IBM Plex Sans", "sans-serif"],
      },
    },
  },
  plugins: [],
};

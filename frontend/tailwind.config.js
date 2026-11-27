/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: "#166534",
          dark: "#14532D",
          deep: "#1B2220",
        },
        mint: {
          DEFAULT: "#BBF7D0",
          soft: "#ECFDF3",
          lime: "#BBE85D",
        },
        skyaccent: {
          DEFAULT: "#0284C7",
          soft: "#E0F2FE",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "Noto Sans Devanagari",
          "Noto Sans Telugu",
          "Noto Sans Tamil",
          "Noto Sans Kannada",
          "Noto Sans Malayalam",
          "Noto Sans Bengali",
          "Noto Sans Gujarati",
          "Noto Sans Gurmukhi",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */

import colors from "tailwindcss/colors";
export default {
  content: ["./dist/public/**/*.{html,js}", "./views/**/*.ejs"],
  theme: {
    extend: {
      invert: {
        50: ".5",
      },
      spacing: {
        5: "1.5rem",
        6: "2rem",
      },
      screens: {
        xxs: { min: "450px" },
        xs: { min: "550px" },
      },
      colors: {
        gray: colors.neutral,
      },
    },
  },
  plugins: [],
  darkMode: ["selector", '[data-mode="dark"]'],
};

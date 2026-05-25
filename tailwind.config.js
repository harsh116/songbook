/** @type {import('tailwindcss').Config} */
export default {
  content: ["./dist/public/**/*.{html,js}", "./views/**/*.ejs"],
  theme: {
    extend: {
      spacing: {
        5: "1.5rem",
        6: "2rem",
      },
      screens: {
        xxs: { min: "450px" },
        xs: { min: "550px" },
      },
    },
  },
  plugins: [],
};

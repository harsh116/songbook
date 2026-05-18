/** @type {import('tailwindcss').Config} */
export default {
  content: ["./dist/public/**/*.{html,js}", "./views/**/*.ejs"],
  theme: {
    extend: {
      spacing: {
        5: "1.5rem",
        6: "2rem",
      },
    },
  },
  plugins: [],
};

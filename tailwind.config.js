/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        cream: "#FAF9F6",
        sand: "#F4F1EA",
        terracotta: {
          DEFAULT: "#C2410C",
          hover: "#9A3412"
        },
        emeraldBrand: "#047857"
      }
    }
  },
  plugins: []
};

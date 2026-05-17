import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fraunces"', "Georgia", "serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
      },
      colors: {
        ink: "#10130E",
        cream: "#F5F1E8",
        sand: "#E8E0CC",
        moss: "#3C5A3E",
        clay: "#B8633E",
      },
    },
  },
  plugins: [],
};

export default config;
